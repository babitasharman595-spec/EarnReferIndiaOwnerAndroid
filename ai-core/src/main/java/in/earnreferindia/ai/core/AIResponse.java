package in.earnreferindia.ai.core;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public class AIResponse {
    private final String requestId;
    private final boolean success;
    private final String outputText;
    private final String errorCode;
    private final String errorMessage;
    private final boolean requiresApproval;
    private final Map<String, Object> data;

    private AIResponse(
            String requestId,
            boolean success,
            String outputText,
            String errorCode,
            String errorMessage,
            boolean requiresApproval,
            Map<String, Object> data
    ) {
        this.requestId = Objects.requireNonNull(requestId, "requestId required");
        this.success = success;
        this.outputText = outputText;
        this.errorCode = errorCode;
        this.errorMessage = errorMessage;
        this.requiresApproval = requiresApproval;
        this.data = (data == null)
                ? Collections.emptyMap()
                : Collections.unmodifiableMap(new HashMap<>(data));
    }

    public static AIResponse success(String requestId, String outputText, boolean requiresApproval, Map<String, Object> data) {
        return new AIResponse(requestId, true, outputText, null, null, requiresApproval, data);
    }

    public static AIResponse error(String requestId, String errorCode, String errorMessage) {
        return new AIResponse(requestId, false, null, errorCode, errorMessage, false, Collections.emptyMap());
    }

    public String getRequestId() {
        return requestId;
    }

    public boolean isSuccess() {
        return success;
    }

    public String getOutputText() {
        return outputText;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public boolean isRequiresApproval() {
        return requiresApproval;
    }

    public Map<String, Object> getData() {
        return data;
    }
}
