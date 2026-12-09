package in.earnreferindia.telegram;

/** Central authorization and auditable Owner decision boundary for bot commands. */
public final class OwnerSecurityPolicy {
    public enum Role { OWNER, ADMIN, STAFF, WORKER, CUSTOMER, UNKNOWN }
    public interface AuditSink { void append(String actorId, String action, String outcome, String reason); }

    private OwnerSecurityPolicy() {}

    public static void requireOwner(String actorId, Role role, String action, AuditSink audit) {
        if (audit == null) throw new IllegalArgumentException("Audit sink is required.");
        String safeActor = actorId == null || actorId.trim().isEmpty() ? "UNKNOWN" : actorId.trim();
        String safeAction = action == null || action.trim().isEmpty() ? "UNSPECIFIED" : action.trim();
        if (role != Role.OWNER || "UNKNOWN".equals(safeActor)) {
            audit.append(safeActor, safeAction, "DENIED", "Owner role required");
            throw new SecurityException("Owner authorization required.");
        }
        audit.append(safeActor, safeAction, "ALLOWED", "Owner authorization passed");
    }
}
