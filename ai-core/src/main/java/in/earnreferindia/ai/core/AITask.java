package in.earnreferindia.ai.core;

import java.util.Objects;

public class AITask {
    public enum Status {
        PENDING,
        RUNNING,
        PENDING_APPROVAL,
        COMPLETED,
        FAILED,
        BLOCKED
    }

    private final String taskId;
    private final String featureId;
    private final String requestedByRole;
    private final String requestedByUserId;
    private final String summary;
    private Status status;
    private String lastError;

    public AITask(
            String taskId,
            String featureId,
            String requestedByRole,
            String requestedByUserId,
            String summary,
            Status status
    ) {
        this.taskId = Objects.requireNonNull(taskId, "taskId required");
        this.featureId = Objects.requireNonNull(featureId, "featureId required");
        this.requestedByRole = Objects.requireNonNull(requestedByRole, "requestedByRole required");
        this.requestedByUserId = Objects.requireNonNull(requestedByUserId, "requestedByUserId required");
        this.summary = Objects.requireNonNull(summary, "summary required");
        this.status = (status == null) ? Status.PENDING : status;
    }

    public String getTaskId() {
        return taskId;
    }

    public String getFeatureId() {
        return featureId;
    }

    public String getRequestedByRole() {
        return requestedByRole;
    }

    public String getRequestedByUserId() {
        return requestedByUserId;
    }

    public String getSummary() {
        return summary;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = Objects.requireNonNull(status, "status required");
    }

    public String getLastError() {
        return lastError;
    }

    public void setLastError(String lastError) {
        this.lastError = lastError;
    }
}
