package in.earnreferindia.ai;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;

class AIWorkCoordinatorTest {
    @Test
    void registryContainsTwentyApprovedFeaturesAndSafetyPolicies() {
        assertEquals(20, AIFeatureRegistry.APPROVED_FEATURES.size());
        assertTrue(AIFeatureRegistry.FRAUD_POLICY.contains("flag"));
        assertTrue(AIFeatureRegistry.FRAUD_POLICY.contains("no automatic"));
        assertTrue(AIFeatureRegistry.REMINDER_POLICY.contains("opt-out"));
    }

    @Test
    void restrictedDeleteActionRequiresOwnerApprovalAndDoesNotCallProvider() throws Exception {
        List<String> events = new ArrayList<>();
        int[] providerCalls = {0};
        AIProvider provider = new AIProvider() {
            public String complete(String type, String input, int limit) {
                providerCalls[0]++;
                return "unexpected";
            }
            public String providerName() { return "test-mock"; }
        };
        AIWorkItem item = new AIWorkItem("DELETE_USER", "owner", "owner-1", "record-1");
        try (AIWorkCoordinator coordinator = new AIWorkCoordinator(
                provider, ignored -> false, (event, work, detail) -> events.add(event))) {
            AIWorkItem result = coordinator.submit(item).get(2, TimeUnit.SECONDS);
            assertEquals(AIWorkItem.Status.NEEDS_OWNER_APPROVAL, result.getStatus());
            assertEquals(0, providerCalls[0]);
            assertTrue(events.contains("OWNER_APPROVAL_REQUIRED"));
        }
    }

    @Test
    void advisoryTaskExecutesAndWritesAuditEvents() throws Exception {
        List<String> events = new ArrayList<>();
        AIProvider provider = new AIProvider() {
            public String complete(String type, String input, int limit) {
                assertEquals(1200, limit);
                return "advisory-result";
            }
            public String providerName() { return "test-mock"; }
        };
        AIWorkItem item = new AIWorkItem("DAILY_REPORT", "owner", "owner-1", "summarize");
        try (AIWorkCoordinator coordinator = new AIWorkCoordinator(
                provider, ignored -> false, (event, work, detail) -> events.add(event))) {
            AIWorkItem result = coordinator.submit(item).get(2, TimeUnit.SECONDS);
            assertEquals(AIWorkItem.Status.COMPLETED, result.getStatus());
            assertEquals("advisory-result", result.getResult());
            assertTrue(events.contains("AI_TASK_RECEIVED"));
            assertTrue(events.contains("AI_TASK_STARTED"));
            assertTrue(events.contains("AI_TASK_COMPLETED"));
        }
    }

    @Test
    void workItemRejectsMissingRequiredInput() {
        assertThrows(IllegalArgumentException.class,
                () -> new AIWorkItem("TASK", "owner", "owner-1", " "));
    }
}
