package in.earnreferindia.ai.core;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Collections;
import org.junit.jupiter.api.Test;

class AIWorkCoordinatorRuntimeStateTest {
    private AIWorkCoordinator newCoordinator(int[] calls) {
        AIProvider provider = new AIProvider() {
            @Override public String getProviderId() { return "test-mock"; }
            @Override public boolean isAvailable() { return true; }
            @Override public AIResponse generate(AIRequest request) {
                calls[0]++;
                return AIResponse.success(request.getRequestId(), "test-ok", false, Collections.emptyMap());
            }
        };
        return new AIWorkCoordinator(provider, new AIFeatureRegistry(), new AIApprovalPolicy(),
                new AIUsageManager(), new AIAuditLogger(), new AIErrorHandler());
    }

    private AIRequest request() {
        return new AIRequest("test-1", "AI_DAILY_BUSINESS_REPORT", "OWNER",
                "owner-test", "Create a test report", "hi", Collections.emptyMap());
    }

    @Test
    void featuresStartDisabledAndOwnerCanEnableAndDisable() {
        int[] calls = {0};
        AIWorkCoordinator coordinator = newCoordinator(calls);

        AIResponse initially = coordinator.execute(request(), AIFeatureRegistry.AccessRole.OWNER, "owner-test");
        assertFalse(initially.isSuccess());
        assertEquals("FEATURE_NOT_ENABLED", initially.getErrorCode());
        assertEquals(0, calls[0]);

        coordinator.setFeatureEnabledByOwner("OWNER", "AI_DAILY_BUSINESS_REPORT", true);
        AIResponse enabled = coordinator.execute(request(), AIFeatureRegistry.AccessRole.OWNER, "owner-test");
        assertTrue(enabled.isSuccess());
        assertEquals(1, calls[0]);

        coordinator.setFeatureEnabledByOwner("OWNER", "AI_DAILY_BUSINESS_REPORT", false);
        AIResponse disabledAgain = coordinator.execute(request(), AIFeatureRegistry.AccessRole.OWNER, "owner-test");
        assertFalse(disabledAgain.isSuccess());
        assertEquals("FEATURE_NOT_ENABLED", disabledAgain.getErrorCode());
        assertEquals(1, calls[0]);
    }

    @Test
    void nonOwnerCannotChangeFeatureState() {
        int[] calls = {0};
        AIWorkCoordinator coordinator = newCoordinator(calls);
        assertThrows(SecurityException.class,
                () -> coordinator.setFeatureEnabledByOwner("CUSTOMER", "AI_DAILY_BUSINESS_REPORT", true));
        assertEquals(0, calls[0]);
    }

    @Test
    void ownerOnlyFeatureCannotBeExecutedByCustomerEvenWhenEnabled() {
        int[] calls = {0};
        AIWorkCoordinator coordinator = newCoordinator(calls);
        coordinator.setFeatureEnabledByOwner("OWNER", "AI_DAILY_BUSINESS_REPORT", true);
        AIResponse response = coordinator.execute(request(), AIFeatureRegistry.AccessRole.CUSTOMER, "customer-test");
        assertFalse(response.isSuccess());
        assertEquals("UNAUTHORIZED_ACTION", response.getErrorCode());
        assertEquals(0, calls[0]);
    }
}
