package in.earnreferindia.telegram;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Resolves one purpose-specific Telegram destination.
 * Routing never sends messages; live dispatch requires a separate Owner-approved gate.
 */
public final class ChannelRoutingPolicy {
    private final Map<String, String> destinations;
    private volatile boolean safeHoldEnabled = true;

    public ChannelRoutingPolicy(Map<String, String> verifiedDestinations) {
        if (verifiedDestinations == null) {
            throw new IllegalArgumentException("Verified channel destinations are required.");
        }
        Map<String, String> normalized = new LinkedHashMap<>();
        for (Map.Entry<String, String> entry : verifiedDestinations.entrySet()) {
            String key = normalizeCategory(entry.getKey());
            String destination = entry.getValue() == null ? "" : entry.getValue().trim();
            if (key.isEmpty() || destination.isEmpty()) {
                throw new IllegalArgumentException("Channel category and destination must not be blank.");
            }
            if (!isValidDestination(destination)) {
                throw new IllegalArgumentException("Invalid Telegram destination for category: " + key);
            }
            if (normalized.put(key, destination) != null) {
                throw new IllegalArgumentException("Duplicate channel category: " + key);
            }
        }
        this.destinations = Collections.unmodifiableMap(normalized);
    }

    /** Returns exactly one configured destination; unknown routes never fall back to a broadcast. */
    public String destinationFor(String contentCategory) {
        String key = normalizeCategory(contentCategory);
        return key.isEmpty() ? null : destinations.get(key);
    }

    public boolean isConfigured(String contentCategory) {
        return destinationFor(contentCategory) != null;
    }

    /** Immutable snapshot of the verified routing registry. */
    public Map<String, String> snapshot() {
        return destinations;
    }

    public boolean isSafeHoldEnabled() {
        return safeHoldEnabled;
    }

    /**
     * SAFE_HOLD can only be released by an explicitly Owner-approved operation.
     * The caller must derive ownerApproved from authenticated server-side authorization,
     * never from an untrusted payload field.
     */
    public void setSafeHold(boolean enabled, boolean ownerApproved) {
        if (!enabled && !ownerApproved) {
            throw new SecurityException("Owner approval is required to release Telegram SAFE_HOLD.");
        }
        safeHoldEnabled = enabled;
    }

    /** Routing permission is not dispatch permission: all three gates must pass. */
    public boolean isLiveDispatchAllowed(boolean ownerApproved, boolean autoPostEnabled) {
        return !safeHoldEnabled && ownerApproved && autoPostEnabled;
    }

    private static String normalizeCategory(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    private static boolean isValidDestination(String value) {
        if (value.matches("@[A-Za-z0-9_]{5,32}")) return true;
        return value.matches("-?[0-9]{5,20}");
    }
}
