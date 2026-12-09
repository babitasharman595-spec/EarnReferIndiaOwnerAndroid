package in.earnreferindia.ai;

import java.util.*;

/**
 * Central roster for the 20 Owner-approved EarnReferIndia AI staff roles.
 * Approval of a role is not the same as runtime activation: execution remains
 * gated until a trusted session and a real server-side provider are configured.
 */
public final class AIStaffRegistry {
    public enum Gate { READY, AUTHENTICATION_REQUIRED, PROVIDER_NOT_CONFIGURED, OWNER_DISABLED }

    public static final class StaffRole {
        private final int featureNumber;
        private final String name;
        private final String responsibility;
        private final String taskType;
        private final String panelScope;
        private final boolean ownerApprovalRequired;
        private final boolean inactiveUntilOwnerEnablement;

        private StaffRole(int number, String name, String responsibility, String taskType,
                          String panelScope, boolean ownerApprovalRequired,
                          boolean inactiveUntilOwnerEnablement) {
            this.featureNumber = number;
            this.name = name;
            this.responsibility = responsibility;
            this.taskType = taskType;
            this.panelScope = panelScope;
            this.ownerApprovalRequired = ownerApprovalRequired;
            this.inactiveUntilOwnerEnablement = inactiveUntilOwnerEnablement;
        }
        public int getFeatureNumber() { return featureNumber; }
        public String getName() { return name; }
        public String getResponsibility() { return responsibility; }
        public String getTaskType() { return taskType; }
        public String getPanelScope() { return panelScope; }
        public boolean isOwnerApprovalRequired() { return ownerApprovalRequired; }
        public boolean isInactiveUntilOwnerEnablement() { return inactiveUntilOwnerEnablement; }
    }

    private static StaffRole role(int n, String name, String responsibility, String task,
                                  String scope, boolean approval, boolean inactive) {
        return new StaffRole(n, name, responsibility, task, scope, approval, inactive);
    }

    public static final List<StaffRole> ROSTER = Collections.unmodifiableList(Arrays.asList(
        role(1, "AI Work Center Lead", "Routes work and tracks task outcomes", "ai_work_center", "OWNER", true, false),
        role(2, "Daily Business Reporter", "Prepares daily operating summaries", "daily_business_report", "OWNER", false, false),
        role(3, "Referral Growth Analyst", "Analyses referral growth and trends", "referral_growth_analytics", "OWNER", false, false),
        role(4, "Fraud & Duplicate Watch", "Flags suspicious patterns for human review only", "fraud_duplicate_detection", "OWNER", true, false),
        role(5, "Customer Support Assistant", "Drafts customer support responses", "customer_support", "CUSTOMER", false, false),
        role(6, "Worker Help Assistant", "Guides Workers through approved workflows", "worker_help", "WORKER", false, false),
        role(7, "Reminder Coordinator", "Plans reminders with retry limits and opt-out", "reminder_engine", "OWNER,CUSTOMER,WORKER", false, false),
        role(8, "Telegram Owner Alert Drafter", "Prepares private Owner alert drafts; no auto-send", "telegram_owner_alerts", "OWNER", true, false),
        role(9, "Language Assistant", "Supports approved multilingual responses", "multilingual_support", "ALL_PANELS", false, false),
        role(10, "Campaign & Content Assistant", "Drafts campaigns and content for Owner review", "campaign_content", "OWNER", true, false),
        role(11, "Referral Link Assistant", "Helps create and explain referral links and codes", "referral_link_assistant", "OWNER,CUSTOMER,WORKER", false, false),
        role(12, "Commission Audit Assistant", "Checks commission calculations and anomalies", "commission_audit", "OWNER", true, false),
        role(13, "App Health Assistant", "Summarises app health and error evidence", "app_health", "OWNER", false, false),
        role(14, "Training & Knowledge Assistant", "Manages future one-week learning plans", "staff_training", "CUSTOMER,WORKER", true, true),
        role(15, "Task Assignment Assistant", "Suggests assignments and follow-ups", "task_assignment", "OWNER,WORKER", true, false),
        role(16, "Cost & Budget Analyst", "Tracks budget and zero-budget guardrails", "cost_budget_dashboard", "OWNER", false, false),
        role(17, "Privacy & Security Watch", "Surfaces privacy and security risks", "privacy_security_watch", "OWNER", false, false),
        role(18, "Feedback Analyst", "Summarises feedback and satisfaction trends", "feedback_satisfaction", "OWNER", false, false),
        role(19, "Retention Assistant", "Suggests opt-in retention and re-engagement actions", "retention_suggestions", "OWNER", true, false),
        role(20, "Business Forecast Analyst", "Prepares forecasts and planning scenarios", "business_forecast", "OWNER", false, false)
    ));

    private AIStaffRegistry() {}

    public static Optional<StaffRole> findByFeatureNumber(int number) {
        return ROSTER.stream().filter(role -> role.getFeatureNumber() == number).findFirst();
    }

    public static Optional<StaffRole> findByTaskType(String taskType) {
        if (taskType == null) return Optional.empty();
        return ROSTER.stream().filter(role -> role.getTaskType().equals(taskType)).findFirst();
    }

    /** Fails closed: no AI work is marked executable without both trusted auth and provider config. */
    public static Gate gate(boolean authenticated, boolean providerConfigured,
                            boolean ownerEnabled, int featureNumber) {
        StaffRole role = findByFeatureNumber(featureNumber).orElse(null);
        if (role == null) return Gate.OWNER_DISABLED;
        if (role.isInactiveUntilOwnerEnablement() && !ownerEnabled) return Gate.OWNER_DISABLED;
        if (!authenticated) return Gate.AUTHENTICATION_REQUIRED;
        if (!providerConfigured) return Gate.PROVIDER_NOT_CONFIGURED;
        return Gate.READY;
    }
}
