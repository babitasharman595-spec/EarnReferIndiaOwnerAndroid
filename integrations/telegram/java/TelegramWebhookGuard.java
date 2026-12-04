package in.earnreferindia.telegram;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Validates Telegram's X-Telegram-Bot-Api-Secret-Token header before update processing. */
public final class TelegramWebhookGuard {
    private TelegramWebhookGuard() {}

    public static boolean isValid(String configuredSecret, String receivedSecret) {
        if (configuredSecret == null || receivedSecret == null) return false;
        byte[] expected = configuredSecret.getBytes(StandardCharsets.UTF_8);
        byte[] actual = receivedSecret.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(expected, actual);
    }

    public static void requireValid(String configuredSecret, String receivedSecret) {
        if (!isValid(configuredSecret, receivedSecret)) {
            throw new SecurityException("Invalid Telegram webhook secret.");
        }
    }
}
