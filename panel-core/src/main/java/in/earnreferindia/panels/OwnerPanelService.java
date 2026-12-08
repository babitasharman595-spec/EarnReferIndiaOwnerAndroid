package in.earnreferindia.panels;

/** Owner-only operations; persistence and identity verification are supplied by the host app. */
public final class OwnerPanelService {
    public interface UserRepository {
        boolean deleteCustomerById(String customerId);
        boolean deleteWorkerById(String workerId);
    }
    public interface AuditLog {
        void record(String actorId, String action, String targetId, boolean succeeded);
    }

    private final PanelAccessPolicy access;
    private final UserRepository users;
    private final AuditLog audit;

    public OwnerPanelService(PanelAccessPolicy access, UserRepository users, AuditLog audit) {
        this.access = access; this.users = users; this.audit = audit;
    }

    public boolean deleteCustomer(PanelAccessPolicy.Role role, String ownerId, String customerId) {
        access.require(role, PanelAccessPolicy.Action.DELETE_CUSTOMER);
        requireId(ownerId, "ownerId"); requireId(customerId, "customerId");
        boolean deleted = users.deleteCustomerById(customerId);
        audit.record(ownerId, "DELETE_CUSTOMER", customerId, deleted);
        return deleted;
    }

    public boolean deleteWorker(PanelAccessPolicy.Role role, String ownerId, String workerId) {
        access.require(role, PanelAccessPolicy.Action.DELETE_WORKER);
        requireId(ownerId, "ownerId"); requireId(workerId, "workerId");
        boolean deleted = users.deleteWorkerById(workerId);
        audit.record(ownerId, "DELETE_WORKER", workerId, deleted);
        return deleted;
    }

    private static void requireId(String value, String field) {
        if (value == null || value.trim().isEmpty()) throw new IllegalArgumentException(field + " is required");
    }
}
