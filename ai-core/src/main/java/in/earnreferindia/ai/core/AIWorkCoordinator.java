package in.earnreferindia.ai.core;

import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Coordinates AI feature execution. The caller MUST supply identity/role verified by a trusted
 * backend. Owner-setting methods are not an authentication mechanism; protect them at the API layer.
 * Approval and enablement are in-memory only in this initial integration and must not be treated as
 * durable approval records or a persistent task queue.
 */
public class AIWorkCoordinator {
    private static final int MAX_PROMPT_LENGTH = 4000;
    private final AIProvider provider;
    private final AIFeatureRegistry featureRegistry;
    private final AIApprovalPolicy approvalPolicy;
    private final AIUsageManager usageManager;
    private final AIAuditLogger auditLogger;
    private final AIErrorHandler errorHandler;
    private final Set<String> enabledFeatures = ConcurrentHashMap.newKeySet();
    private final Set<String> ownerApprovedFeatures = ConcurrentHashMap.newKeySet();

    public AIWorkCoordinator(AIProvider provider, AIFeatureRegistry featureRegistry,
            AIApprovalPolicy approvalPolicy, AIUsageManager usageManager,
            AIAuditLogger auditLogger, AIErrorHandler errorHandler) {
        this.provider = Objects.requireNonNull(provider, "provider required");
        this.featureRegistry = Objects.requireNonNull(featureRegistry, "featureRegistry required");
        this.approvalPolicy = Objects.requireNonNull(approvalPolicy, "approvalPolicy required");
        this.usageManager = Objects.requireNonNull(usageManager, "usageManager required");
        this.auditLogger = Objects.requireNonNull(auditLogger, "auditLogger required");
        this.errorHandler = Objects.requireNonNull(errorHandler, "errorHandler required");
        for (AIFeatureRegistry.FeatureSpec spec : featureRegistry.getFeatures().values()) {
            if (spec.isDefaultEnabled()) enabledFeatures.add(spec.getFeatureId());
        }
    }

    public void setFeatureEnabledByOwner(String actorRole, String featureId, boolean enabled) {
        requireOwner(actorRole);
        String key = normalizeId(featureId);
        if (featureRegistry.getFeature(key) == null) throw new IllegalArgumentException("Unknown AI feature.");
        if (enabled) enabledFeatures.add(key); else enabledFeatures.remove(key);
    }

    public void grantOwnerApproval(String actorRole, String featureId) {
        requireOwner(actorRole);
        String key = normalizeId(featureId);
        if (featureRegistry.getFeature(key) == null) throw new IllegalArgumentException("Unknown AI feature.");
        ownerApprovedFeatures.add(key);
    }

    public AIResponse execute(AIRequest request, AIFeatureRegistry.AccessRole verifiedRole, String verifiedUserId) {
        String requestId = request == null ? "unknown-request" : request.getRequestId();
        try {
            if (request == null) throw new IllegalArgumentException("Request cannot be null.");
            if (verifiedRole == null || verifiedUserId == null || verifiedUserId.isBlank())
                throw new SecurityException("Verified identity required.");
            if (request.getPrompt() == null || request.getPrompt().length() > MAX_PROMPT_LENGTH)
                throw new IllegalArgumentException("Prompt is missing or exceeds maximum length.");
            String feature = normalizeId(request.getFeatureId());
            AIFeatureRegistry.FeatureSpec spec = featureRegistry.getFeature(feature);
            if (spec == null) throw new IllegalArgumentException("Unknown AI feature ID.");
            if (!spec.isAllowedForRole(verifiedRole)) throw new SecurityException("Role not authorized.");
            if (!enabledFeatures.contains(feature)) {
                audit("BLOCKED_DISABLED_OR_UNAPPROVED", requestId, verifiedRole, verifiedUserId, feature);
                return AIResponse.error(requestId, "FEATURE_NOT_ENABLED", "Feature is disabled or awaiting Owner activation.");
            }
            boolean needsApproval = approvalPolicy.requiresOwnerApproval(feature) || spec.isRequiresOwnerApproval();
            if (needsApproval && verifiedRole != AIFeatureRegistry.AccessRole.OWNER && !ownerApprovedFeatures.contains(feature)) {
                audit("OWNER_APPROVAL_REQUIRED_NOT_QUEUED", requestId, verifiedRole, verifiedUserId, feature);
                Map<String,Object> data = new HashMap<>();
                data.put("status", AITask.Status.PENDING_APPROVAL.name());
                data.put("queued", false);
                return AIResponse.success(requestId, "Owner approval is required. The request has not been executed or queued.", true, data);
            }
            if (!provider.isAvailable()) {
                audit("PROVIDER_UNAVAILABLE", requestId, verifiedRole, verifiedUserId, feature);
                return AIResponse.error(requestId, "PROVIDER_UNAVAILABLE", "AI provider is currently unavailable.");
            }
            if (!usageManager.tryConsume(verifiedUserId, feature)) {
                audit("RATE_LIMITED", requestId, verifiedRole, verifiedUserId, feature);
                return AIResponse.error(requestId, "QUOTA_EXCEEDED", "Daily AI usage limit reached.");
            }
            AIRequest trustedRequest = new AIRequest(request.getRequestId(), feature, verifiedRole.name(),
                    verifiedUserId, request.getPrompt(), request.getLanguage(),
                    request.getMetadata() == null ? Collections.emptyMap() : request.getMetadata());
            AIResponse response = provider.generate(trustedRequest);
            audit(response != null && response.isSuccess() ? "SUCCESS" : "FAILED", requestId, verifiedRole, verifiedUserId, feature);
            return response == null ? AIResponse.error(requestId, "EMPTY_PROVIDER_RESPONSE", "AI provider returned no response.") : response;
        } catch (Exception ex) {
            try { audit("ERROR", requestId, verifiedRole, verifiedUserId, request == null ? "AI_CORE" : request.getFeatureId()); }
            catch (RuntimeException ignored) { }
            return errorHandler.toErrorResponse(requestId, ex, auditLogger);
        }
    }

    private void audit(String outcome, String requestId, AIFeatureRegistry.AccessRole role, String userId, String feature) {
        auditLogger.record(requestId, role == null ? "" : role.name(), userId, feature, "EXECUTE", outcome);
    }
    private void requireOwner(String role) {
        if (!"OWNER".equalsIgnoreCase(role == null ? "" : role.trim()))
            throw new SecurityException("Only OWNER can modify AI settings.");
    }
    private String normalizeId(String id) {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("Feature ID is required.");
        return id.trim().toUpperCase(Locale.ROOT);
    }
}
