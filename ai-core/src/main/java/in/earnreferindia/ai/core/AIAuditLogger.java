package in.earnreferindia.ai.core;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

public class AIAuditLogger {
    public static final class AuditEntry {
        private final String timestampUtc;
        private final String requestId;
        private final String actorRole;
        private final String actorUserId;
        private final String featureId;
        private final String action;
        private final String outcome;

        public AuditEntry(
                String timestampUtc,
                String requestId,
                String actorRole,
                String actorUserId,
                String featureId,
                String action,
                String outcome
        ) {
            this.timestampUtc = timestampUtc;
            this.requestId = requestId;
            this.actorRole = actorRole;
            this.actorUserId = actorUserId;
            this.featureId = featureId;
            this.action = action;
            this.outcome = outcome;
        }

        public String getTimestampUtc() {
            return timestampUtc;
        }

        public String getRequestId() {
            return requestId;
        }

        public String getActorRole() {
            return actorRole;
        }

        public String getActorUserId() {
            return actorUserId;
        }

        public String getFeatureId() {
            return featureId;
        }

        public String getAction() {
            return action;
        }

        public String getOutcome() {
            return outcome;
        }
    }

    private final List<AuditEntry> entries = Collections.synchronizedList(new ArrayList<>());

    public void record(
            String requestId,
            String actorRole,
            String actorUserId,
            String featureId,
            String action,
            String outcome
    ) {
        entries.add(new AuditEntry(
                Instant.now().toString(),
                Objects.toString(requestId, ""),
                Objects.toString(actorRole, ""),
                Objects.toString(actorUserId, ""),
                Objects.toString(featureId, ""),
                Objects.toString(action, ""),
                Objects.toString(outcome, "")
        ));
    }

    public List<AuditEntry> getEntriesSnapshot() {
        synchronized (entries) {
            return Collections.unmodifiableList(new ArrayList<>(entries));
        }
    }
}
