package in.earnreferindia.ai;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AIStaffRegistryTest {
    @Test void exposesAllTwentyApprovedStaffRoles() {
        assertEquals(20, AIStaffRegistry.ROSTER.size());
        for (int number = 1; number <= 20; number++) {
            assertTrue(AIStaffRegistry.findByFeatureNumber(number).isPresent());
        }
    }

    @Test void fraudRoleRequiresOwnerReview() {
        var fraud = AIStaffRegistry.findByFeatureNumber(4).orElseThrow();
        assertTrue(fraud.isOwnerApprovalRequired());
        assertEquals("fraud_duplicate_detection", fraud.getTaskType());
    }

    @Test void trainingRemainsInactiveUntilOwnerEnablesIt() {
        var training = AIStaffRegistry.findByFeatureNumber(14).orElseThrow();
        assertTrue(training.isInactiveUntilOwnerEnablement());
        assertEquals(AIStaffRegistry.Gate.OWNER_DISABLED,
            AIStaffRegistry.gate(true, true, false, 14));
        assertEquals(AIStaffRegistry.Gate.READY,
            AIStaffRegistry.gate(true, true, true, 14));
    }

    @Test void noWorkRunsWithoutAuthenticationAndProvider() {
        assertEquals(AIStaffRegistry.Gate.AUTHENTICATION_REQUIRED,
            AIStaffRegistry.gate(false, true, true, 2));
        assertEquals(AIStaffRegistry.Gate.PROVIDER_NOT_CONFIGURED,
            AIStaffRegistry.gate(true, false, true, 2));
        assertEquals(AIStaffRegistry.Gate.READY,
            AIStaffRegistry.gate(true, true, true, 2));
    }

    @Test void telegramRoleIsDraftOnlyByOwnerApproval() {
        var telegram = AIStaffRegistry.findByFeatureNumber(8).orElseThrow();
        assertTrue(telegram.isOwnerApprovalRequired());
        assertTrue(telegram.getResponsibility().contains("no auto-send"));
    }
}
