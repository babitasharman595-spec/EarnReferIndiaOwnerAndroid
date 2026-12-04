package in.earnreferindia.client;

import java.io.IOException;

/** AI requests are sent to the server; no provider key is stored in this client or APK. */
public final class AiGatewayClient {
    private final PanelApiClient api;
    public AiGatewayClient(PanelApiClient api) { this.api = api; }

    public String submitTask(String taskJson) throws IOException, InterruptedException {
        return api.post("api/ai/v1/ai/tasks", taskJson);
    }

    public String getTask(String taskId) throws IOException, InterruptedException {
        if (taskId == null || !taskId.matches("[A-Za-z0-9_-]{1,100}")) {
            throw new IllegalArgumentException("Invalid task ID");
        }
        return api.get("api/ai/v1/ai/tasks/" + taskId);
    }
}
