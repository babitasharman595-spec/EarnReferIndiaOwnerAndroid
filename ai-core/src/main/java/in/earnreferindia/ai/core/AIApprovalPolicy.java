package in.earnreferindia.ai.core;

import java.util.Collections;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class AIApprovalPolicy {
    private static final Set<String> ALWAYS_REQUIRE_OWNER_APPROVAL;

    static {
        Set<String> set = new HashSet<>();
        set.add("TELEGRAM_OWNER_ALERTS");
        set.add("AUTOMATED_REMINDER_ENGINE");
        set.add("AI_RETENTION_REENGAGEMENT");
        set.add("AI_STAFF_TRAINING_KB");
        ALWAYS_REQUIRE_OWNER_APPROVAL = Collections.unmodifiableSet(set);
    }

    public boolean requiresOwnerApproval(String featureId) {
        if (featureId == null || featureId.isBlank()) {
            return true;
        }
        return ALWAYS_REQUIRE_OWNER_APPROVAL.contains(featureId.trim().toUpperCase(Locale.ROOT));
    }

    public boolean isFraudFlagOnly(String featureId) {
        return "AI_FRAUD_DUPLICATE_DETECTION".equalsIgnoreCase(featureId == null ? "" : featureId.trim());
    }
}
