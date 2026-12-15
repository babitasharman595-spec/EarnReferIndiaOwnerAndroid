package in.earnreferindia.ai.core;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public class AIRequest {
    private final String requestId;
    private final String featureId;
    private final String role;
    private final String userId;
    private final String prompt;
    private final String language;
    private final Map<String, Object> metadata;

    public AIRequest(
            String requestId,
            String featureId,
            String role,
            String userId,
            String prompt,
            String language,
            Map<String, Object> metadata
    ) {
        this.requestId = Objects.requireNonNull(requestId, "requestId required");
        this.featureId = Objects.requireNonNull(featureId, "featureId required");
        this.role = Objects.requireNonNull(role, "role required");
        this.userId = Objects.requireNonNull(userId, "userId required");
        this.prompt = Objects.requireNonNull(prompt, "prompt required");
        this.language = (language == null || language.isBlank()) ? "hi" : language.trim();
        this.metadata = (metadata == null)
                ? Collections.emptyMap()
                : Collections.unmodifiableMap(new HashMap<>(metadata));
    }

    public String getRequestId() { return requestId; }
    public String getFeatureId() { return featureId; }
    public String getRole() { return role; }
    public String getUserId() { return userId; }
    public String getPrompt() { return prompt; }
    public String getLanguage() { return language; }
    public Map<String, Object> getMetadata() { return metadata; }
}
