package in.earnreferindia.telegram;

/**
 * Referral-points ledger service. Store implementations MUST make transaction()
 * atomic and durable, including the unique referral ID check and ledger insert.
 * Payment processing is intentionally out of scope.
 */
public final class ReferralPointsService {
    public enum Result { RECORDED, DUPLICATE }
    public interface Work<T> { T run(Transaction tx) throws Exception; }
    public interface Store { <T> T transaction(Work<T> work) throws Exception; }
    public interface Transaction {
        boolean referralExists(String referralId) throws Exception;
        int balanceOf(String customerId) throws Exception;
        void setBalance(String customerId, int newBalance) throws Exception;
        void appendLedger(String customerId, int delta, String type, String reference, String actorId, String reason) throws Exception;
    }
    public interface OwnerAuthorizer { boolean isOwner(String actorId); }

    private final Store store;
    private final OwnerAuthorizer ownerAuthorizer;

    public ReferralPointsService(Store store, OwnerAuthorizer ownerAuthorizer) {
        if (store == null || ownerAuthorizer == null) throw new IllegalArgumentException("Dependencies are required.");
        this.store = store;
        this.ownerAuthorizer = ownerAuthorizer;
    }

    public Result recordReferral(String referralId, String customerId, int points) throws Exception {
        requireText(referralId, "referralId");
        requireText(customerId, "customerId");
        if (points <= 0) throw new IllegalArgumentException("Referral points must be positive.");
        return store.transaction(tx -> {
            if (tx.referralExists(referralId)) return Result.DUPLICATE;
            int updated = Math.addExact(tx.balanceOf(customerId), points);
            tx.setBalance(customerId, updated);
            tx.appendLedger(customerId, points, "REFERRAL_EARNED", referralId, "SYSTEM", "Verified referral");
            return Result.RECORDED;
        });
    }

    public int adjustByOwner(String actorId, String customerId, int delta, String reason) throws Exception {
        requireText(actorId, "actorId");
        requireText(customerId, "customerId");
        requireText(reason, "reason");
        if (!ownerAuthorizer.isOwner(actorId)) throw new SecurityException("Owner permission required.");
        if (delta == 0) throw new IllegalArgumentException("Points adjustment cannot be zero.");
        return store.transaction(tx -> {
            int updated = Math.addExact(tx.balanceOf(customerId), delta);
            if (updated < 0) throw new IllegalArgumentException("Points balance cannot become negative.");
            tx.setBalance(customerId, updated);
            tx.appendLedger(customerId, delta, "OWNER_ADJUSTMENT", "owner-adjustment", actorId, reason.trim());
            return updated;
        });
    }

    private static void requireText(String value, String name) {
        if (value == null || value.trim().isEmpty()) throw new IllegalArgumentException(name + " is required.");
    }
}
