package in.earnreferindia.panels;

/** Customer reads and support requests are always scoped to the authenticated customer. */
public final class CustomerPanelService {
    public interface CustomerRepository {
        String getReferralSummaryForCustomer(String customerId);
        String createSupportRequest(String customerId, String message);
    }
    private final PanelAccessPolicy access;
    private final CustomerRepository customers;

    public CustomerPanelService(PanelAccessPolicy access, CustomerRepository customers) {
        this.access = access; this.customers = customers;
    }

    public String getReferralSummary(PanelAccessPolicy.Role role, String customerId) {
        access.require(role, PanelAccessPolicy.Action.VIEW_OWN_REFERRALS);
        require(customerId, "customerId");
        return customers.getReferralSummaryForCustomer(customerId);
    }

    public String requestSupport(PanelAccessPolicy.Role role, String customerId, String message) {
        access.require(role, PanelAccessPolicy.Action.REQUEST_SUPPORT);
        require(customerId, "customerId"); require(message, "message");
        return customers.createSupportRequest(customerId, message);
    }

    private static void require(String value, String field) {
        if (value == null || value.trim().isEmpty()) throw new IllegalArgumentException(field + " is required");
    }
}
