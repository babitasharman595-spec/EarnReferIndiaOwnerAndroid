import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/** EarnReferIndia Owner API reference client. Java 17+. */
public final class EarnReferIndiaOwnerApiClient {
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15)).build();
    private final String endpoint;
    private final String anonKey;
    private final String ownerAccessToken;

    public EarnReferIndiaOwnerApiClient(String supabaseUrl, String anonKey, String ownerAccessToken) {
        this.endpoint = supabaseUrl.replaceAll("/+$", "") + "/functions/v1/owner-task-handover";
        this.anonKey = require(anonKey, "anonKey");
        this.ownerAccessToken = require(ownerAccessToken, "ownerAccessToken");
    }

    public String getTaskBoard() throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint))
                .timeout(Duration.ofSeconds(30))
                .header("apikey", anonKey)
                .header("Authorization", "Bearer " + ownerAccessToken)
                .GET().build();
        return send(request);
    }

    public String handoffTask(long taskId, String toAgent, String message) throws Exception {
        if (taskId <= 0) throw new IllegalArgumentException("taskId must be positive");
        String body = "{\"task_id\":" + taskId + ",\"to_agent\":\""
                + escape(require(toAgent, "toAgent")) + "\",\"message\":\""
                + escape(message == null ? "" : message) + "\"}";
        HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint))
                .timeout(Duration.ofSeconds(30))
                .header("apikey", anonKey)
                .header("Authorization", "Bearer " + ownerAccessToken)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body)).build();
        return send(request);
    }

    private String send(HttpRequest request) throws Exception {
        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("EarnReferIndia API HTTP " + response.statusCode()
                    + ": " + response.body());
        }
        return response.body();
    }

    private static String require(String value, String name) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException(name + " is required");
        return value;
    }

    private static String escape(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t");
    }

    public static void main(String[] args) throws Exception {
        EarnReferIndiaOwnerApiClient client = new EarnReferIndiaOwnerApiClient(
                System.getenv("ERI_SUPABASE_URL"),
                System.getenv("ERI_SUPABASE_ANON_KEY"),
                System.getenv("ERI_OWNER_ACCESS_TOKEN"));
        // Safe default: read-only task-board request; no automatic handoff.
        System.out.println(client.getTaskBoard());
    }
}