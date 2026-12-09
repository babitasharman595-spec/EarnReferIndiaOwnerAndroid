package in.earnreferindia.telegram;

/** Owner-only pin controls. Production persistence is not required for Telegram pin state. */
public final class PinManager {
    public enum Action { PIN, UNPIN, UNPIN_ALL }
    public interface Authorizer { boolean isOwner(String actorId); }
    public interface PinApi {
        String pinChatMessage(String chatId, int messageId) throws Exception;
        String unpinChatMessage(String chatId, int messageId) throws Exception;
        String unpinAllChatMessages(String chatId) throws Exception;
    }
    public interface AuditSink { void record(String actorId, String action, String chatId, int messageId); }

    private final Authorizer authorizer;
    private final PinApi api;
    private final AuditSink audit;

    public PinManager(Authorizer authorizer, PinApi api, AuditSink audit) {
        if (authorizer == null || api == null || audit == null) throw new IllegalArgumentException("Dependencies are required.");
        this.authorizer = authorizer;
        this.api = api;
        this.audit = audit;
    }

    public void execute(String actorId, String chatId, Action action, int messageId) throws Exception {
        if (actorId == null || actorId.trim().isEmpty()) throw new SecurityException("Authenticated actor is required.");
        if (!authorizer.isOwner(actorId)) throw new SecurityException("Owner permission required.");
        if (chatId == null || chatId.trim().isEmpty()) throw new IllegalArgumentException("Verified chat ID is required.");
        if (action == null) throw new IllegalArgumentException("Action is required.");
        if (action != Action.UNPIN_ALL && messageId <= 0) throw new IllegalArgumentException("Valid message ID is required.");

        switch (action) {
            case PIN: api.pinChatMessage(chatId, messageId); break;
            case UNPIN: api.unpinChatMessage(chatId, messageId); break;
            case UNPIN_ALL: api.unpinAllChatMessages(chatId); break;
            default: throw new IllegalArgumentException("Unsupported pin action.");
        }
        audit.record(actorId, action.name(), chatId, messageId);
    }
}
