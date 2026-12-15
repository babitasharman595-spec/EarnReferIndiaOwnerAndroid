package in.earnreferindia.ai.core;

/** Provider abstraction. Implementations must enforce backend-side authentication and safety. */
public interface AIProvider {
    String getProviderId();
    boolean isAvailable();
    AIResponse generate(AIRequest request);
}
