package in.earnreferindia.ai.core;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Thread-safe in-memory daily quota tracker. Not durable across restarts or multiple instances.
 * Feature limits are counted per user and feature, preventing one user's usage consuming another's quota.
 */
public class AIUsageManager {
    public static final int DEFAULT_MAX_REQUESTS_PER_USER_PER_DAY = 100;
    public static final int MAX_IDENTIFIER_LENGTH = 128;

    private static final class DailyCounter {
        private final LocalDate dateUtc;
        private final AtomicInteger count = new AtomicInteger();
        private DailyCounter(LocalDate dateUtc) { this.dateUtc = dateUtc; }
    }

    private final int maxRequestsPerUserPerDay;
    private final Map<String, Integer> featureDailyCaps;
    private final Clock utcClock;
    private final ConcurrentHashMap<String, DailyCounter> userDailyCounters = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, DailyCounter> featureDailyCounters = new ConcurrentHashMap<>();

    public AIUsageManager() { this(DEFAULT_MAX_REQUESTS_PER_USER_PER_DAY, Collections.emptyMap(), Clock.systemUTC()); }
    public AIUsageManager(int maxRequestsPerUserPerDay) { this(maxRequestsPerUserPerDay, Collections.emptyMap(), Clock.systemUTC()); }
    public AIUsageManager(int maxRequestsPerUserPerDay, Map<String, Integer> featureDailyCaps) {
        this(maxRequestsPerUserPerDay, featureDailyCaps, Clock.systemUTC());
    }
    public AIUsageManager(int maxRequestsPerUserPerDay, Map<String, Integer> featureDailyCaps, Clock clock) {
        if (maxRequestsPerUserPerDay <= 0) throw new IllegalArgumentException("Daily user limit must be positive");
        this.maxRequestsPerUserPerDay = maxRequestsPerUserPerDay;
        this.utcClock = Objects.requireNonNull(clock, "clock required").withZone(ZoneOffset.UTC);
        Map<String, Integer> copy = new HashMap<>();
        if (featureDailyCaps != null) {
            for (Map.Entry<String, Integer> e : featureDailyCaps.entrySet()) {
                String key = normalizeFeatureKey(e.getKey());
                Integer cap = e.getValue();
                if (key == null || cap == null || cap <= 0) throw new IllegalArgumentException("Invalid feature daily cap");
                copy.put(key, cap);
            }
        }
        this.featureDailyCaps = Collections.unmodifiableMap(copy);
    }

    public boolean tryConsume(String userId) { return tryConsume(userId, null); }

    public boolean tryConsume(String userId, String featureId) {
        String user = sanitizeUserId(userId);
        if (user == null) return false;
        String feature = normalizeFeatureKey(featureId);
        Integer cap = feature == null ? null : featureDailyCaps.get(feature);
        String featureKey = feature == null ? null : user + "\u0000" + feature;

        for (int attempt = 0; attempt < 64; attempt++) {
            LocalDate today = currentUtcDate();
            DailyCounter userCounter = currentCounter(userDailyCounters, user, today);
            DailyCounter featureCounter = cap == null ? null : currentCounter(featureDailyCounters, featureKey, today);
            if (!today.equals(currentUtcDate())) continue;

            int used = userCounter.count.get();
            if (used >= maxRequestsPerUserPerDay || !userCounter.count.compareAndSet(used, used + 1)) continue;
            if (featureCounter == null) return true;

            int featureUsed = featureCounter.count.get();
            if (featureUsed < cap && featureCounter.count.compareAndSet(featureUsed, featureUsed + 1)) return true;
            userCounter.count.decrementAndGet();
            if (featureUsed >= cap) return false;
        }
        return false;
    }

    public int getCount(String userId) {
        String user = sanitizeUserId(userId);
        if (user == null) return 0;
        DailyCounter c = userDailyCounters.get(user);
        return c == null || !currentUtcDate().equals(c.dateUtc) ? 0 : Math.max(0, c.count.get());
    }
    public int getRemainingQuota(String userId) { return Math.max(0, maxRequestsPerUserPerDay - getCount(userId)); }
    public int getFeatureCountToday(String userId, String featureId) {
        String user = sanitizeUserId(userId), feature = normalizeFeatureKey(featureId);
        if (user == null || feature == null) return 0;
        DailyCounter c = featureDailyCounters.get(user + "\u0000" + feature);
        return c == null || !currentUtcDate().equals(c.dateUtc) ? 0 : Math.max(0, c.count.get());
    }
    /** Aggregate across users is intentionally not exposed as a quota decision. */
    public int getFeatureCountToday(String featureId) { return 0; }
    public int getFeatureRemainingQuota(String userId, String featureId) {
        String feature = normalizeFeatureKey(featureId);
        if (feature == null) return 0;
        Integer cap = featureDailyCaps.get(feature);
        return cap == null ? maxRequestsPerUserPerDay : Math.max(0, cap - getFeatureCountToday(userId, feature));
    }
    public int getMaxRequestsPerUserPerDay() { return maxRequestsPerUserPerDay; }
    public Map<String, Integer> getFeatureDailyCaps() { return featureDailyCaps; }
    public boolean isPersistentStorageBacked() { return false; }
    public String getPersistenceMode() { return "IN_MEMORY_NON_PERSISTENT"; }
    public void resetUserCounter(String userId) {
        String user = sanitizeUserId(userId);
        if (user != null) {
            userDailyCounters.remove(user);
            String prefix = user + "\u0000";
            featureDailyCounters.keySet().removeIf(k -> k.startsWith(prefix));
        }
    }
    public void clearAllInMemoryCounters() { userDailyCounters.clear(); featureDailyCounters.clear(); }

    private LocalDate currentUtcDate() { return Instant.now(utcClock).atZone(ZoneOffset.UTC).toLocalDate(); }
    private DailyCounter currentCounter(ConcurrentHashMap<String, DailyCounter> map, String key, LocalDate day) {
        while (true) {
            DailyCounter old = map.get(key);
            if (old != null && day.equals(old.dateUtc)) return old;
            DailyCounter fresh = new DailyCounter(day);
            if (old == null) {
                DailyCounter raced = map.putIfAbsent(key, fresh);
                if (raced == null) return fresh;
            } else if (map.replace(key, old, fresh)) return fresh;
        }
    }
    private String sanitizeUserId(String value) {
        if (value == null) return null;
        String s = value.trim();
        if (s.isEmpty() || s.length() > MAX_IDENTIFIER_LENGTH) return null;
        for (int i = 0; i < s.length(); i++) if (Character.isISOControl(s.charAt(i)) || Character.isWhitespace(s.charAt(i))) return null;
        return s;
    }
    private String normalizeFeatureKey(String value) {
        if (value == null) return null;
        String s = value.trim();
        return s.isEmpty() || s.length() > MAX_IDENTIFIER_LENGTH ? null : s.toUpperCase(Locale.ROOT);
    }
}
