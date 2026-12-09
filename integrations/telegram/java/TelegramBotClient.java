package in.earnreferindia.telegram;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.StringJoiner;

/**
 * Server-side Telegram Bot API client for EarnReferIndia.
 * Keep bot tokens on a trusted server; never embed them in Android APKs.
 * Compatible with standard Java runtimes that provide HttpURLConnection.
 */
public final class TelegramBotClient implements PinManager.PinApi {
    private static final int CONNECT_TIMEOUT_MS = (int) Duration.ofSeconds(5).toMillis();
    private static final int READ_TIMEOUT_MS = (int) Duration.ofSeconds(20).toMillis();
    private final String token;

    public TelegramBotClient(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new IllegalArgumentException("Telegram bot token is required.");
        }
        this.token = token.trim();
    }

    public String getMe() throws Exception {
        return call("getMe", Map.of());
    }

    public String getChatMember(String chatId, String userId) throws Exception {
        return call("getChatMember", Map.of(
            "chat_id", chatId,
            "user_id", userId
        ));
    }

    public String pinChatMessage(String chatId, int messageId) throws Exception {
        if (chatId == null || chatId.trim().isEmpty() || messageId <= 0) throw new IllegalArgumentException("Valid chatId and messageId are required.");
        return call("pinChatMessage", Map.of("chat_id", chatId, "message_id", String.valueOf(messageId)));
    }

    public String unpinChatMessage(String chatId, int messageId) throws Exception {
        if (chatId == null || chatId.trim().isEmpty() || messageId <= 0) throw new IllegalArgumentException("Valid chatId and messageId are required.");
        return call("unpinChatMessage", Map.of("chat_id", chatId, "message_id", String.valueOf(messageId)));
    }

    public String unpinAllChatMessages(String chatId) throws Exception {
        if (chatId == null || chatId.trim().isEmpty()) throw new IllegalArgumentException("chatId is required.");
        return call("unpinAllChatMessages", Map.of("chat_id", chatId));
    }

    public String sendMessage(String chatId, String message) throws Exception {
        if (chatId == null || chatId.trim().isEmpty()) {
            throw new IllegalArgumentException("chatId is required.");
        }
        if (message == null || message.trim().isEmpty()) {
            throw new IllegalArgumentException("message is required.");
        }
        if (message.length() > 4096) {
            throw new IllegalArgumentException("Telegram text messages must not exceed 4096 characters.");
        }
        return call("sendMessage", Map.of(
            "chat_id", chatId,
            "text", message,
            "disable_web_page_preview", "true"
        ));
    }

    private String call(String method, Map<String, String> parameters) throws Exception {
        URL endpoint = new URL("https://api.telegram.org/bot" + token + "/" + method);
        HttpURLConnection connection = (HttpURLConnection) endpoint.openConnection();
        connection.setRequestMethod("POST");
        connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
        connection.setReadTimeout(READ_TIMEOUT_MS);
        connection.setDoOutput(true);
        connection.setRequestProperty("Content-Type", "application/x-www-form-urlencoded; charset=UTF-8");

        StringJoiner form = new StringJoiner("&");
        for (Map.Entry<String, String> entry : parameters.entrySet()) {
            form.add(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8.name())
                + "=" + URLEncoder.encode(entry.getValue(), StandardCharsets.UTF_8.name()));
        }

        byte[] payload = form.toString().getBytes(StandardCharsets.UTF_8);
        try (OutputStream output = connection.getOutputStream()) {
            output.write(payload);
        }

        int status = connection.getResponseCode();
        InputStream stream = status >= 200 && status < 300
            ? connection.getInputStream() : connection.getErrorStream();
        StringBuilder response = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(stream, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) response.append(line);
        } finally {
            connection.disconnect();
        }

        String body = response.toString();
        if (status < 200 || status >= 300 || !body.contains("\"ok\":true")) {
            throw new IllegalStateException("Telegram API request failed (HTTP "
                + status + "): " + body);
        }
        return body;
    }
}
