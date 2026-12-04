package in.earnreferindia.client;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/** Thin Android/JVM client. The server remains authoritative for identity and role permissions. */
public final class PanelApiClient {
    private final HttpClient http;
    private final URI baseUri;
    private final String accessToken;

    public PanelApiClient(String baseUrl, String accessToken) {
        if (baseUrl == null || accessToken == null || accessToken.isBlank()) {
            throw new IllegalArgumentException("Base URL and access token are required");
        }
        this.baseUri = URI.create(baseUrl.endsWith("/") ? baseUrl : baseUrl + "/");
        this.accessToken = accessToken;
        this.http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    public String get(String relativePath) throws IOException, InterruptedException {
        return send("GET", relativePath, null);
    }

    public String post(String relativePath, String json) throws IOException, InterruptedException {
        return send("POST", relativePath, json);
    }

    public String patch(String relativePath, String json) throws IOException, InterruptedException {
        return send("PATCH", relativePath, json);
    }

    public String delete(String relativePath) throws IOException, InterruptedException {
        return send("DELETE", relativePath, null);
    }

    private String send(String method, String path, String json) throws IOException, InterruptedException {
        if (path == null || path.startsWith("/") || path.contains("..")) {
            throw new IllegalArgumentException("Use a safe relative API path");
        }
        HttpRequest.Builder builder = HttpRequest.newBuilder(baseUri.resolve(path))
                .timeout(Duration.ofSeconds(25))
                .header("Authorization", "Bearer " + accessToken)
                .header("Accept", "application/json");
        if (json != null) {
            builder.header("Content-Type", "application/json")
                    .method(method, HttpRequest.BodyPublishers.ofString(json));
        } else {
            builder.method(method, HttpRequest.BodyPublishers.noBody());
        }
        HttpResponse<String> response = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new ApiException(response.statusCode(), response.body());
        }
        return response.body();
    }

    public static final class ApiException extends IOException {
        private final int statusCode;
        public ApiException(int statusCode, String body) {
            super("API request failed (" + statusCode + "): " + body);
            this.statusCode = statusCode;
        }
        public int getStatusCode() { return statusCode; }
    }
}
