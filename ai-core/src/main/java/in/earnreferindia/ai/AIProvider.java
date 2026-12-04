package in.earnreferindia.ai;

/** Provider boundary for the AI Work Center. Implement with an approved model gateway. */
public interface AIProvider {
    String complete(String taskType, String input, int maxOutputTokens) throws Exception;
    String providerName();
}
