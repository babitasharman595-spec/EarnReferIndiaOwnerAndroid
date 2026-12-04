package in.earnreferindia.ai;

import java.util.*;

/** Approved EarnReferIndia AI feature inventory. All high-impact actions remain Owner-gated. */
public final class AIFeatureRegistry {
    private AIFeatureRegistry() {}
    public static final List<String> APPROVED_FEATURES = Collections.unmodifiableList(Arrays.asList(
        "AI Work Center", "AI Daily Business Report", "AI Referral Growth Analytics",
        "AI Fraud and Duplicate Detection", "AI Customer Support Assistant",
        "AI Worker Help Assistant", "Automated Reminder Engine", "Telegram Owner Alerts",
        "AI Multi-language Support", "AI Campaign and Content Assistant",
        "AI Referral Link and Code Assistant", "AI Commission Audit Assistant",
        "AI App Health and Error Assistant", "AI Staff Training and Knowledge Base",
        "AI Task Assignment and Follow-up", "AI Cost and Budget Dashboard",
        "AI Privacy and Security Watch", "AI User Feedback and Satisfaction Analysis",
        "AI Retention and Re-engagement Suggestions", "AI Forecast and Business Planning"
    ));

    public static final String FRAUD_POLICY =
        "AI may flag suspected fraud or duplicates only. Owner review is mandatory; no automatic suspend, delete, or reject.";
    public static final String REMINDER_POLICY =
        "Reminder delivery must support retry limits, opt-out, quiet hours, and delivery audit records.";
}
