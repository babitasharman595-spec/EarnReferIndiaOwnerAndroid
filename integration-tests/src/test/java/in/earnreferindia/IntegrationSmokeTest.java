package in.earnreferindia;

import in.earnreferindia.ai.AIFeatureRegistry;
import in.earnreferindia.panels.PanelAccessPolicy;
import in.earnreferindia.telegram.ChannelRoutingPolicy;
import in.earnreferindia.telegram.TelegramWebhookGuard;
import java.util.Map;

/** Dependency-free smoke tests for shared integration policies. */
public final class IntegrationSmokeTest {
    public static void main(String[] args) {
        PanelAccessPolicy access = new PanelAccessPolicy();
        check(access.isAllowed(PanelAccessPolicy.Role.OWNER, PanelAccessPolicy.Action.DELETE_CUSTOMER),
                "Owner must be allowed to delete a customer");
        check(!access.isAllowed(PanelAccessPolicy.Role.WORKER, PanelAccessPolicy.Action.DELETE_CUSTOMER),
                "Worker must not delete a customer");
        check(access.isAllowed(PanelAccessPolicy.Role.WORKER, PanelAccessPolicy.Action.UPDATE_OWN_TASK),
                "Worker must update own assigned task");
        check(!access.isAllowed(PanelAccessPolicy.Role.CUSTOMER, PanelAccessPolicy.Action.VIEW_AUDIT_LOG),
                "Customer must not view audit logs");

        check(TelegramWebhookGuard.isValid("secret-123", "secret-123"),
                "Correct Telegram webhook secret must pass");
        check(!TelegramWebhookGuard.isValid("secret-123", "wrong-secret"),
                "Incorrect Telegram webhook secret must fail");

        ChannelRoutingPolicy routing = new ChannelRoutingPolicy(
                Map.of("offers", "@EarnReferIndiaOffers63", "workers", "@EarnReferIndiaWorkers"));
        check("@EarnReferIndiaOffers63".equals(routing.destinationFor("offers")),
                "Offers must route to the offers channel");
        check(routing.destinationFor(" OFFERS ") != null,
                "Channel categories must be normalized safely");
        check(routing.destinationFor("unknown") == null,
                "Unknown content categories must not broadcast");
        check(routing.isSafeHoldEnabled(), "Telegram SAFE_HOLD must default to enabled");
        check(!routing.isLiveDispatchAllowed(true, true),
                "Live dispatch must remain blocked while SAFE_HOLD is enabled");
        boolean approvalRequired = false;
        try {
            routing.setSafeHold(false, false);
        } catch (SecurityException expected) {
            approvalRequired = true;
        }
        check(approvalRequired, "Releasing SAFE_HOLD must require Owner approval");
        routing.setSafeHold(false, true);
        check(!routing.isLiveDispatchAllowed(false, true),
                "Live dispatch must require Owner approval at dispatch time");
        check(!routing.isLiveDispatchAllowed(true, false),
                "Live dispatch must require auto-post to be explicitly enabled");
        check(routing.isLiveDispatchAllowed(true, true),
                "Dispatch gate must pass only after all explicit approvals");

        check(AIFeatureRegistry.APPROVED_FEATURES.size() == 20,
                "All 20 approved AI features must be registered");
        check(AIFeatureRegistry.FRAUD_POLICY.contains("Owner review"),
                "Fraud decisions must require Owner review");

        System.out.println("PASS: shared integration smoke tests");
    }

    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
