package in.earnreferindia.telegram;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Small verification report model; a PASS requires an executed check, not a planned check. */
public final class FinalVerificationReport {
    public static final class Check {
        public final String name;
        public final boolean passed;
        public final String detail;
        public Check(String name, boolean passed, String detail) {
            if (name == null || name.trim().isEmpty()) throw new IllegalArgumentException("Check name is required.");
            this.name = name;
            this.passed = passed;
            this.detail = detail == null ? "" : detail;
        }
    }

    private final List<Check> checks = new ArrayList<>();
    public void add(Check check) { if (check == null) throw new IllegalArgumentException("Check is required."); checks.add(check); }
    public List<Check> checks() { return Collections.unmodifiableList(checks); }
    public boolean allPassed() { return !checks.isEmpty() && checks.stream().allMatch(c -> c.passed); }
    public long passedCount() { return checks.stream().filter(c -> c.passed).count(); }
    public long failedCount() { return checks.stream().filter(c -> !c.passed).count(); }
    public String status() { return allPassed() ? "PASS" : "NOT_READY"; }
}
