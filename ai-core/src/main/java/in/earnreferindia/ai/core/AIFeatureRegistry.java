package in.earnreferindia.ai.core;

import java.util.Collections;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/** Immutable allow-list of supported AI features and permitted application roles. */
public final class AIFeatureRegistry {
    public enum AccessRole { OWNER, CUSTOMER, WORKER }

    public static final class FeatureSpec {
        private final String featureId;
        private final String title;
        private final boolean requiresOwnerApproval;
        private final boolean defaultEnabled;
        private final Set<AccessRole> allowedRoles;

        public FeatureSpec(String featureId, String title, boolean requiresOwnerApproval,
                           boolean defaultEnabled, Set<AccessRole> allowedRoles) {
            this.featureId = normalize(featureId);
            this.title = Objects.requireNonNull(title, "title required");
            this.requiresOwnerApproval = requiresOwnerApproval;
            this.defaultEnabled = defaultEnabled;
            if (allowedRoles == null || allowedRoles.isEmpty()) {
                throw new IllegalArgumentException("At least one allowed role is required");
            }
            this.allowedRoles = Collections.unmodifiableSet(EnumSet.copyOf(allowedRoles));
        }
        public String getFeatureId() { return featureId; }
        public String getTitle() { return title; }
        public boolean isRequiresOwnerApproval() { return requiresOwnerApproval; }
        public boolean isDefaultEnabled() { return defaultEnabled; }
        public boolean isAllowedForRole(AccessRole role) { return role != null && allowedRoles.contains(role); }
        public Set<AccessRole> getAllowedRoles() { return allowedRoles; }
    }

    private final Map<String, FeatureSpec> features;

    public AIFeatureRegistry() {
        Map<String, FeatureSpec> map = new LinkedHashMap<>();
        register(map, "AI_WORK_CENTER", "AI Work Center", false, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_DAILY_BUSINESS_REPORT", "AI Daily Business Report", false, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_REFERRAL_GROWTH_ANALYTICS", "AI Referral Growth Analytics", false, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_FRAUD_DUPLICATE_DETECTION", "AI Fraud and Duplicate Detection", true, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_CUSTOMER_SUPPORT_ASSISTANT", "AI Customer Support Assistant", false, EnumSet.of(AccessRole.CUSTOMER, AccessRole.OWNER));
        register(map, "AI_WORKER_HELP_ASSISTANT", "AI Worker Help Assistant", false, EnumSet.of(AccessRole.WORKER, AccessRole.OWNER));
        register(map, "AUTOMATED_REMINDER_ENGINE", "Automated Reminder Engine", true, EnumSet.of(AccessRole.OWNER));
        register(map, "TELEGRAM_OWNER_ALERTS", "Telegram Owner Alerts", true, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_MULTILANGUAGE_SUPPORT", "AI Multilanguage Support", false, EnumSet.of(AccessRole.OWNER, AccessRole.CUSTOMER, AccessRole.WORKER));
        register(map, "AI_CAMPAIGN_CONTENT_ASSISTANT", "AI Campaign and Content Assistant", true, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_REFERRAL_LINK_CODE_ASSISTANT", "AI Referral Link and Code Assistant", false, EnumSet.of(AccessRole.OWNER, AccessRole.WORKER));
        register(map, "AI_COMMISSION_AUDIT_ASSISTANT", "AI Commission Audit Assistant", true, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_APP_HEALTH_ERROR_ASSISTANT", "AI App Health and Error Assistant", false, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_STAFF_TRAINING_KB", "AI Staff Training Knowledge Base", true, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_TASK_ASSIGNMENT_FOLLOWUP", "AI Task Assignment and Follow-up", true, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_COST_BUDGET_DASHBOARD", "AI Cost and Budget Dashboard", false, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_PRIVACY_SECURITY_WATCH", "AI Privacy and Security Watch", true, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_USER_FEEDBACK_ANALYSIS", "AI User Feedback Analysis", false, EnumSet.of(AccessRole.OWNER));
        register(map, "AI_RETENTION_REENGAGEMENT", "AI Retention and Re-engagement", true, EnumSetOfOwner());
        register(map, "AI_FORECAST_BUSINESS_PLANNING", "AI Forecast and Business Planning", false, EnumSet.of(AccessRole.OWNER));
        features = Collections.unmodifiableMap(map);
    }

    private static Set<AccessRole> EnumSetOfOwner() { return EnumSet.of(AccessRole.OWNER); }

    private static void register(Map<String, FeatureSpec> map, String id, String title,
                                 boolean approval, Set<AccessRole> roles) {
        String key = normalize(id);
        FeatureSpec spec = new FeatureSpec(key, title, approval, false, roles);
        if (map.putIfAbsent(key, spec) != null) throw new IllegalStateException("Duplicate AI feature: " + key);
    }

    public FeatureSpec getFeature(String featureId) {
        if (featureId == null) return null;
        return features.get(featureId.trim().toUpperCase(Locale.ROOT));
    }
    public Map<String, FeatureSpec> getFeatures() { return features; }

    private static String normalize(String value) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException("Feature ID is required");
        return value.trim().toUpperCase(Locale.ROOT);
    }
}
