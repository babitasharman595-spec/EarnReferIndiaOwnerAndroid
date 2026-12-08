package in.earnreferindia.ai;

import java.time.Duration;
import java.util.Set;
import java.util.concurrent.*;

/**
 * Coordinates AI work with explicit human approval gates.
 * AI output is advisory. It cannot suspend, delete, reject, or alter user records.
 */
public final class AIWorkCoordinator implements AutoCloseable {
    public interface AuditSink {
        void record(String event, AIWorkItem item, String detail);
    }
    public interface ApprovalPolicy {
        boolean requiresOwnerApproval(AIWorkItem item);
    }

    private static final Set<String> RESTRICTED_ACTIONS = Set.of(
        "SUSPEND_USER", "DELETE_USER", "REJECT_USER", "CHANGE_COMMISSION",
        "BROADCAST_ALL_CHANNELS", "CHANGE_SECURITY_POLICY", "ISSUE_CREDENTIAL"
    );

    private final AIProvider provider;
    private final ApprovalPolicy approvalPolicy;
    private final AuditSink audit;
    private final ExecutorService executor;

    public AIWorkCoordinator(AIProvider provider, ApprovalPolicy approvalPolicy, AuditSink audit) {
        if (provider == null || approvalPolicy == null || audit == null) {
            throw new IllegalArgumentException("Provider, approval policy, and audit sink are required");
        }
        this.provider = provider;
        this.approvalPolicy = approvalPolicy;
        this.audit = audit;
        this.executor = Executors.newFixedThreadPool(4, runnable -> {
            Thread thread = new Thread(runnable, "earnrefer-ai-worker");
            thread.setDaemon(true);
            return thread;
        });
    }

    public CompletableFuture<AIWorkItem> submit(AIWorkItem item) {
        audit.record("AI_TASK_RECEIVED", item, item.getTaskType());
        if (isRestricted(item.getTaskType()) || approvalPolicy.requiresOwnerApproval(item)) {
            item.setStatus(AIWorkItem.Status.NEEDS_OWNER_APPROVAL);
            audit.record("OWNER_APPROVAL_REQUIRED", item, "AI cannot execute privileged action");
            return CompletableFuture.completedFuture(item);
        }
        return CompletableFuture.supplyAsync(() -> execute(item), executor);
    }

    private AIWorkItem execute(AIWorkItem item) {
        item.setStatus(AIWorkItem.Status.RUNNING);
        audit.record("AI_TASK_STARTED", item, provider.providerName());
        try {
            String result = provider.complete(item.getTaskType(), item.getInput(), 1200);
            item.setResult(result == null ? "" : result);
            item.setStatus(AIWorkItem.Status.COMPLETED);
            audit.record("AI_TASK_COMPLETED", item, "Advisory output generated");
        } catch (Exception exception) {
            item.setError(exception.getClass().getSimpleName() + ": " + exception.getMessage());
            item.setStatus(AIWorkItem.Status.FAILED);
            audit.record("AI_TASK_FAILED", item, item.getError());
        }
        return item;
    }

    private boolean isRestricted(String taskType) {
        return RESTRICTED_ACTIONS.contains(taskType.trim().toUpperCase());
    }

    public static boolean awaitWithinTarget(CompletableFuture<?> task, Duration target) {
        try {
            task.get(target.toMillis(), TimeUnit.MILLISECONDS);
            return true;
        } catch (TimeoutException timeout) {
            return false;
        } catch (Exception failure) {
            return false;
        }
    }

    @Override public void close() {
        executor.shutdown();
        try {
            if (!executor.awaitTermination(5, TimeUnit.SECONDS)) executor.shutdownNow();
        } catch (InterruptedException interrupted) {
            executor.shutdownNow();
            Thread.currentThread().interrupt();
        }
    }
}
