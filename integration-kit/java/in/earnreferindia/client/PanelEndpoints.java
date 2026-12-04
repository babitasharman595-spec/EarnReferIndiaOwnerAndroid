package in.earnreferindia.client;

/** Canonical API paths shared by Owner, Customer, and Worker clients. */
public final class PanelEndpoints {
    private PanelEndpoints() {}
    public static final String OWNER_PROFILE = "api/panel/v1/owner/profile";
    public static final String OWNER_CUSTOMERS = "api/panel/v1/owner/customers";
    public static final String OWNER_WORKERS = "api/panel/v1/owner/workers";
    public static final String CUSTOMER_PROFILE = "api/panel/v1/customer/profile";
    public static final String CUSTOMER_REFERRALS = "api/panel/v1/customer/referrals";
    public static final String WORKER_PROFILE = "api/panel/v1/worker/profile";
    public static final String WORKER_TASKS = "api/panel/v1/worker/tasks";
    public static final String REPORTS = "api/panel/v1/reports";
}
