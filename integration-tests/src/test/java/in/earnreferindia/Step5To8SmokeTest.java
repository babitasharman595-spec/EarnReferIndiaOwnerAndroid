package in.earnreferindia;

import in.earnreferindia.telegram.FinalVerificationReport;
import in.earnreferindia.telegram.OwnerSecurityPolicy;
import in.earnreferindia.telegram.PinManager;
import in.earnreferindia.telegram.ReferralPointsService;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Dependency-free tests for Step 5–8 policy and service behavior. */
public final class Step5To8SmokeTest {
    public static void main(String[] args) throws Exception {
        final Set<String> audit = new HashSet<>();
        final int[] pinCalls = {0};
        PinManager pins = new PinManager(
            actor -> "owner-1".equals(actor),
            new PinManager.PinApi() {
                public String pinChatMessage(String chat, int id) { pinCalls[0]++; return "ok"; }
                public String unpinChatMessage(String chat, int id) { pinCalls[0]++; return "ok"; }
                public String unpinAllChatMessages(String chat) { pinCalls[0]++; return "ok"; }
            },
            (actor, action, chat, id) -> audit.add(actor + ":" + action + ":" + chat)
        );
        pins.execute("owner-1", "@test-channel", PinManager.Action.PIN, 12);
        check(pinCalls[0] == 1, "Owner pin call should execute");
        expectSecurity(() -> pins.execute("worker-1", "@test-channel", PinManager.Action.PIN, 12));

        final Map<String, Integer> balances = new HashMap<>();
        final Set<String> referrals = new HashSet<>();
        ReferralPointsService ledger = new ReferralPointsService(new ReferralPointsService.Store() {
            public <T> T transaction(ReferralPointsService.Work<T> work) throws Exception {
                ReferralPointsService.Transaction tx = new ReferralPointsService.Transaction() {
                    public boolean referralExists(String id) { return referrals.contains(id); }
                    public int balanceOf(String customer) { return balances.getOrDefault(customer, 0); }
                    public void setBalance(String customer, int value) { balances.put(customer, value); }
                    public void appendLedger(String customer, int delta, String type, String ref, String actor, String reason) {
                        if ("REFERRAL_EARNED".equals(type)) referrals.add(ref);
                    }
                };
                return work.run(tx);
            }
        }, actor -> "owner-1".equals(actor));
        check(ledger.recordReferral("ref-1", "customer-1", 10) == ReferralPointsService.Result.RECORDED,
            "First referral should be recorded");
        check(ledger.recordReferral("ref-1", "customer-1", 10) == ReferralPointsService.Result.DUPLICATE,
            "Duplicate referral must be rejected");
        check(ledger.adjustByOwner("owner-1", "customer-1", 5, "QA adjustment") == 15,
            "Owner adjustment should update balance");
        expectSecurity(() -> ledger.adjustByOwner("worker-1", "customer-1", 5, "not allowed"));

        final String[] decision = {""};
        OwnerSecurityPolicy.requireOwner("owner-1", OwnerSecurityPolicy.Role.OWNER, "PIN", 
            (actor, action, outcome, reason) -> decision[0] = outcome);
        check("ALLOWED".equals(decision[0]), "Owner decision should be audited");
        expectSecurity(() -> OwnerSecurityPolicy.requireOwner("worker-1", OwnerSecurityPolicy.Role.WORKER,
            "DELETE", (actor, action, outcome, reason) -> decision[0] = outcome));
        check("DENIED".equals(decision[0]), "Denied action should be audited");

        FinalVerificationReport report = new FinalVerificationReport();
        report.add(new FinalVerificationReport.Check("step5-owner-pin", true, "mock API"));
        report.add(new FinalVerificationReport.Check("step6-duplicate-referral", true, "in-memory test"));
        report.add(new FinalVerificationReport.Check("step7-owner-guard", true, "policy test"));
        check(report.allPassed() && report.passedCount() == 3 && report.failedCount() == 0,
            "Verification report should aggregate executed checks");
        System.out.println("PASS: Step 5–8 smoke tests (mock/in-memory only)");
    }

    private static void expectSecurity(CheckedRunnable action) throws Exception {
        try { action.run(); throw new AssertionError("Expected SecurityException"); }
        catch (SecurityException expected) { /* expected */ }
    }
    private interface CheckedRunnable { void run() throws Exception; }
    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
