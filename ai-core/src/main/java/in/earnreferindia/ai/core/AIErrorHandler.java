package in.earnreferindia.ai.core;

import java.io.IOException;
import java.net.SocketTimeoutException;
import java.util.Objects;
import java.util.concurrent.TimeoutException;
import java.util.regex.Pattern;

/** Maps internal failures to safe responses without exposing stack traces or credentials. */
public class AIErrorHandler {
    private static final Pattern SECRET = Pattern.compile("(?i)\\b(api[_-]?key|secret|password|token|authorization|bearer|cookie|private[_-]?key)\\b\\s*[:=]\\s*[^\\s,;]+");
    private static final Pattern EMAIL = Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}");
    private static final Pattern PHONE = Pattern.compile("(?<!\\d)(\\+?\\d{1,3}[-\\s]?)?\\d{10}(?!\\d)");

    public AIResponse toErrorResponse(String requestId, Throwable error) {
        String id = safeId(requestId);
        Throwable root = root(error);
        if (root instanceof SecurityException) return AIResponse.error(id, "UNAUTHORIZED_ACTION", "Action is not permitted for this role or session.");
        if (root instanceof TimeoutException || root instanceof SocketTimeoutException) return AIResponse.error(id, "REQUEST_TIMEOUT", "AI request timed out. Please try again.");
        if (root instanceof IOException) return AIResponse.error(id, "NETWORK_ERROR", "Unable to reach AI backend service.");
        if (root instanceof IllegalArgumentException) {
            String message = sanitizeForUser(root.getMessage());
            return AIResponse.error(id, "INVALID_REQUEST", message.isEmpty() ? "Invalid AI request parameters." : message);
        }
        if (root instanceof IllegalStateException) {
            String message = sanitizeForUser(root.getMessage());
            return AIResponse.error(id, "INVALID_STATE", message.isEmpty() ? "AI service is not ready for this request." : message);
        }
        return AIResponse.error(id, "AI_PROCESSING_ERROR", "Unable to process AI request safely.");
    }

    public AIResponse toErrorResponse(String requestId, Throwable error, AIAuditLogger auditLogger) {
        AIResponse response = toErrorResponse(requestId, error);
        if (auditLogger != null) {
            try { auditLogger.record(safeId(requestId), "SYSTEM", "SYSTEM", "AI_CORE", "ERROR_HANDLER", response.getErrorCode()); }
            catch (RuntimeException ignored) { /* Error reporting must not leak or mask the original failure. */ }
        }
        return response;
    }

    public String sanitizeForUser(String value) {
        if (value == null || value.isBlank()) return "";
        String s = value.replace('\r', ' ').replace('\n', ' ').trim();
        if (s.matches("(?is).*?(\\bat\\s+[\\w.$]+\\(|caused by:|exception in thread|[a-z]:\\\\).*")) return "";
        s = SECRET.matcher(s).replaceAll("[REDACTED]");
        s = EMAIL.matcher(s).replaceAll("[REDACTED_EMAIL]");
        s = PHONE.matcher(s).replaceAll("[REDACTED_PHONE]");
        s = s.replaceAll("\\s+", " ").trim();
        if (s.toLowerCase(java.util.Locale.ROOT).matches(".*(secret|password|authorization|private key).*")) return "";
        return s.length() > 180 ? s.substring(0, 180).trim() + "..." : s;
    }
    public String formatSafeLogSummary(String requestId, Throwable error) {
        Throwable r = root(error);
        return "requestId=" + safeId(requestId) + " errorType=" + (r == null ? "NONE" : r.getClass().getSimpleName());
    }
    private String safeId(String id) {
        if (id == null || id.isBlank()) return "unknown-request";
        String s = id.trim().replaceAll("[^A-Za-z0-9._-]", "_");
        return s.substring(0, Math.min(64, s.length()));
    }
    private Throwable root(Throwable e) {
        if (e == null) return null;
        Throwable t = e;
        for (int i = 0; i < 8 && t.getCause() != null && t.getCause() != t; i++) t = t.getCause();
        return t;
    }
}
