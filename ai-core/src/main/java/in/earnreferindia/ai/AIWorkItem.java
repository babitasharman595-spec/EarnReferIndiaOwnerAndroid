package in.earnreferindia.ai;

import java.time.Instant;
import java.util.UUID;

/** Immutable work request shared by AI, Owner, Worker, and support workflows. */
public final class AIWorkItem {
    public enum Status { RECEIVED, RUNNING, NEEDS_OWNER_APPROVAL, COMPLETED, FAILED }

    private final String id;
    private final String taskType;
    private final String sourcePanel;
    private final String requesterId;
    private final String input;
    private final Instant createdAt;
    private volatile Status status;
    private volatile String result;
    private volatile String error;

    public AIWorkItem(String taskType, String sourcePanel, String requesterId, String input) {
        this.id = UUID.randomUUID().toString();
        this.taskType = require(taskType, "taskType");
        this.sourcePanel = require(sourcePanel, "sourcePanel");
        this.requesterId = require(requesterId, "requesterId");
        this.input = require(input, "input");
        this.createdAt = Instant.now();
        this.status = Status.RECEIVED;
    }

    private static String require(String value, String field) {
        if (value == null || value.trim().isEmpty()) throw new IllegalArgumentException(field + " is required");
        return value.trim();
    }

    public String getId() { return id; }
    public String getTaskType() { return taskType; }
    public String getSourcePanel() { return sourcePanel; }
    public String getRequesterId() { return requesterId; }
    public String getInput() { return input; }
    public Instant getCreatedAt() { return createdAt; }
    public Status getStatus() { return status; }
    public String getResult() { return result; }
    public String getError() { return error; }
    void setStatus(Status value) { status = value; }
    void setResult(String value) { result = value; }
    void setError(String value) { error = value; }
}
