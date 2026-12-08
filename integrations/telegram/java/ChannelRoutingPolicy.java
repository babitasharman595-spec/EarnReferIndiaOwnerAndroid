package in.earnreferindia.telegram;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

/** Routes approved content to one purpose-specific destination; never broadcasts by default. */
public final class ChannelRoutingPolicy {
    private final Map<String, String> destinations;

    public ChannelRoutingPolicy(Map<String, String> verifiedDestinations) {
        this.destinations = Collections.unmodifiableMap(new LinkedHashMap<>(verifiedDestinations));
    }

    public String destinationFor(String contentCategory) {
        if (contentCategory == null) return null;
        return destinations.get(contentCategory.trim().toLowerCase());
    }

    public boolean isConfigured(String contentCategory) {
        String destination = destinationFor(contentCategory);
        return destination != null && !destination.trim().isEmpty();
    }

    public Map<String, String> snapshot() { return destinations; }
}
