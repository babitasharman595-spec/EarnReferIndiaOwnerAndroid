package com.earnreferindia.telegram;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.List;
import java.util.Objects;

/**
 * Server-side JDBC adapter for the private Supabase schema.
 * Never package database credentials or service-role keys in Android APKs.
 * Supply a server-managed DataSource; never log connection strings or tokens.
 */
public final class TelegramWorkflowBridge {
    private final DataSource dataSource;

    public TelegramWorkflowBridge(DataSource dataSource) {
        this.dataSource = Objects.requireNonNull(dataSource, "dataSource");
    }

    public static final class Receipt {
        public final String channel;
        public final String status;
        public final String messageId;
        public final String errorCode;

        public Receipt(String channel, String status, String messageId, String errorCode) {
            this.channel = Objects.requireNonNull(channel, "channel");
            this.status = Objects.requireNonNull(status, "status");
            this.messageId = messageId;
            this.errorCode = errorCode;
        }

        public boolean delivered() {
            return "DELIVERED".equals(status) && messageId != null && !messageId.isEmpty();
        }
    }

    /** Returns true only when this invocation acquired a new durable lock. */
    public boolean acquire(String dedupKey) throws SQLException {
        requireKey(dedupKey);
        String sql = "insert into private.telegram_deduplication_store " +
                "(dedup_key, status) values (?, 'LOCKED') on conflict (dedup_key) do nothing";
        try (Connection c = dataSource.getConnection();
             PreparedStatement p = c.prepareStatement(sql)) {
            p.setString(1, dedupKey);
            return p.executeUpdate() == 1;
        }
    }

    /**
     * Record actual per-channel receipts. Any failed receipt or DB failure leaves
     * the dedup key LOCKED. Audit failure is marked in a separate best-effort write.
     */
    public void recordDispatch(String dedupKey, List<Receipt> receipts) throws SQLException {
        requireKey(dedupKey);
        Objects.requireNonNull(receipts, "receipts");
        boolean allDelivered = !receipts.isEmpty();
        for (Receipt receipt : receipts) {
            if (receipt == null || !receipt.delivered()) allDelivered = false;
        }

        if (!allDelivered) {
            try {
                insertAuditRows(dedupKey, receipts);
            } catch (SQLException auditError) {
                markAuditSinkFailed(dedupKey);
                throw auditError;
            }
            return; // Failed/timeout/non-2xx dispatch: lock remains LOCKED.
        }

        String insert = "insert into private.telegram_channel_audit_sink " +
                "(dedup_key, channel, dispatch_status, message_id, error_code) values (?, ?, ?, ?, ?)";
        String complete = "update private.telegram_deduplication_store " +
                "set status='COMPLETED', audit_sink_failed=false, completed_at=now(), updated_at=now() " +
                "where dedup_key=? and status='LOCKED'";

        try (Connection c = dataSource.getConnection()) {
            c.setAutoCommit(false);
            try {
                try (PreparedStatement p = c.prepareStatement(insert)) {
                    for (Receipt r : receipts) {
                        p.setString(1, dedupKey);
                        p.setString(2, r.channel);
                        p.setString(3, r.status);
                        p.setString(4, r.messageId);
                        p.setString(5, r.errorCode);
                        p.addBatch();
                    }
                    p.executeBatch();
                }
                try (PreparedStatement p = c.prepareStatement(complete)) {
                    p.setString(1, dedupKey);
                    if (p.executeUpdate() != 1) {
                        throw new SQLException("Dedup lock missing or not LOCKED");
                    }
                }
                c.commit();
            } catch (SQLException e) {
                c.rollback();
                markAuditSinkFailedAfterRollback(c, dedupKey);
                throw e;
            }
        } catch (SQLException e) {
            // The lock is not released. Caller must treat the operation as unresolved.
            throw e;
        }
    }

    private void insertAuditRows(String key, List<Receipt> receipts) throws SQLException {
        String sql = "insert into private.telegram_channel_audit_sink " +
                "(dedup_key, channel, dispatch_status, message_id, error_code) values (?, ?, ?, ?, ?)";
        try (Connection c = dataSource.getConnection();
             PreparedStatement p = c.prepareStatement(sql)) {
            for (Receipt r : receipts) {
                if (r == null) continue;
                p.setString(1, key);
                p.setString(2, r.channel);
                p.setString(3, r.status);
                p.setString(4, r.messageId);
                p.setString(5, r.errorCode);
                p.addBatch();
            }
            p.executeBatch();
        }
    }

    public void markAuditSinkFailed(String key) {
        try (Connection c = dataSource.getConnection()) {
            markAuditSinkFailedAfterRollback(c, key);
        } catch (SQLException ignored) {
            // Database unavailable: caller must retain auditSinkFailed=true in memory/result.
            // Deliberately do not log exception text, credentials, or request headers.
        }
    }

    private void markAuditSinkFailedAfterRollback(Connection c, String key) throws SQLException {
        String sql = "update private.telegram_deduplication_store " +
                "set audit_sink_failed=true, updated_at=now() where dedup_key=? and status='LOCKED'";
        try (PreparedStatement p = c.prepareStatement(sql)) {
            p.setString(1, key);
            p.executeUpdate();
        }
    }

    private static void requireKey(String key) {
        if (key == null || key.trim().isEmpty() || key.length() > 200) {
            throw new IllegalArgumentException("Invalid dedup key");
        }
    }
}
