import { setTimeout as delay } from "node:timers/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { sendTelegramMessage: sharedTelegramSend } = require("../../telegram-bridge/api/telegram-relay.js");

const CHANNEL_BY_GAME = Object.freeze({
  "Win Go 30s": "@Earn_Refer_India",
  "Win Go 1Min": "@EarnReferIndiaOffers63"
});
const SUPPORT_ID = "@ONLINEWORKSuppor";
const MAX_RESPONSE_BYTES = 256 * 1024;

function allowedFeedUrl(raw, allowlist) {
  const u = new URL(raw);
  if (u.protocol !== "https:") throw new Error("Feed must use HTTPS");
  if (!allowlist.includes(u.hostname.toLowerCase())) throw new Error("Feed host is not allowlisted");
  if (u.username || u.password) throw new Error("Credentials in feed URL are forbidden");
  return u;
}

export function unwrapPublicFeedResponse(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Invalid feed response envelope");
  }
  if (payload.code !== undefined && Number(payload.code) !== 0) {
    const message = String(payload.msg ?? "upstream rejected request").slice(0, 120);
    throw new Error("BDG_FEED_BLOCKED: upstream code " + String(payload.code) + ": " + message);
  }
  if (payload.data && typeof payload.data === "object") return payload.data;
  return payload;
}

function validateResult(data, sourceUrl) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid result payload");
  const rawGame = String(data.game ?? "").trim().replace(/\s+/g, " ");
  const period = String(data.period ?? "").trim();
  const declaredResult = String(data.result ?? "").trim();
  const declaredAt = String(data.declaredAt ?? "").trim();
  if (!period || period.length > 80 || !declaredResult || declaredResult.length > 120) {
    throw new Error("Required declared-result fields are missing or too long");
  }
  const gameKey = rawGame.toLowerCase();
  const game = gameKey === "win go 30s" ? "Win Go 30s"
    : ["win go 1m", "win go 1min"].includes(gameKey) ? "Win Go 1Min" : null;
  if (!game) throw new Error("Unexpected game; only Win Go 30s and Win Go 1Min are enabled");
  if (!declaredAt || Number.isNaN(Date.parse(declaredAt))) throw new Error("A valid declaredAt timestamp is required");
  const parsedSource = new URL(String(data.sourceUrl ?? sourceUrl));
  if (parsedSource.protocol !== "https:" || parsedSource.hostname !== new URL(sourceUrl).hostname) {
    throw new Error("Source URL does not match the configured feed host");
  }
  return { game, period, result: declaredResult, declaredAt: new Date(declaredAt).toISOString(), sourceUrl: parsedSource.href };
}

function formatPost(r) {
  return [
    "🔴 LIVE RESULT",
    "Game: " + r.game,
    "Period: " + r.period,
    "Result: " + r.result,
    "Declared At: " + r.declaredAt,
    "Status: SOURCE VERIFIED",
    "",
    "Telegram Support: " + SUPPORT_ID
  ].join("\n");
}

export function createMemoryStore() {
  const seen = new Set();
  return {
    async hasSeen(key) { return seen.has(key); },
    async markSeen(key) { seen.add(key); }
  };
}

export function createMonitor(env = process.env, deps = {}) {
  const fetchImpl = deps.fetch ?? fetch;
  const store = deps.store ?? createMemoryStore();
  const allowlist = String(env.BDG_SOURCE_HOST_ALLOWLIST ?? "")
    .split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
  const feedRaw = String(env.BDG_RESULTS_FEED_URL ?? "");
  const autoPost = String(env.BDG_AUTO_POST ?? "false").toLowerCase() === "true";
  const sourceVerified = String(env.BDG_SOURCE_VERIFIED ?? "false").toLowerCase() === "true";
  const token = String(env.TELEGRAM_BOT_TOKEN ?? "");
  const sendTelegram = deps.sendTelegramMessage ?? ((chatId, text) => sharedTelegramSend({ token, chatId, text, fetchImpl }));
  const pollMs = Math.max(30_000, Number(env.BDG_POLL_MS ?? 30_000) || 30_000);

  async function pollOnce() {
    if (!feedRaw || !allowlist.length) return { status: "BLOCKED", reason: "Official public results feed is not configured" };
    if (!sourceVerified) return { status: "BLOCKED", reason: "Source has not been technically verified" };
    const feedUrl = allowedFeedUrl(feedRaw, allowlist);
    const response = await fetchImpl(feedUrl, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error("Results feed returned HTTP " + response.status);
    const declaredLength = Number(response.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_RESPONSE_BYTES) throw new Error("Feed response too large");
    const raw = await response.text();
    if (Buffer.byteLength(raw) > MAX_RESPONSE_BYTES) throw new Error("Feed response too large");
    const payload = unwrapPublicFeedResponse(JSON.parse(raw));
    const result = validateResult(payload, feedUrl.href);
    const key = result.game + ":" + result.period;
    if (await store.hasSeen(key)) return { status: "DUPLICATE", period: result.period };
    if (!autoPost) return { status: "DRAFT_ONLY", period: result.period, message: formatPost(result) };
    if (!token) return { status: "BLOCKED", reason: "Telegram bot token is not configured" };
    const channel = CHANNEL_BY_GAME[result.game];
    const delivery = await sendTelegram(channel, formatPost(result));
    if (!delivery?.ok || delivery.messageId == null) throw new Error("Telegram delivery failed");
    await store.markSeen(key);
    return { status: "POSTED", game: result.game, channel, period: result.period, messageId: delivery.messageId };
  }

  async function run(signal) {
    while (!signal?.aborted) {
      try {
        const outcome = await pollOnce();
        deps.onStatus?.(outcome);
      } catch (error) {
        deps.onError?.(String(error?.message ?? error));
      }
      await delay(pollMs, undefined, { signal }).catch(() => {});
    }
  }
  return { pollOnce, run };
}

if (import.meta.url === new URL(process.argv[1] ?? "", "file:").href) {
  const controller = new AbortController();
  process.on("SIGINT", () => controller.abort());
  process.on("SIGTERM", () => controller.abort());
  const monitor = createMonitor(process.env, {
    onStatus: status => console.log("[BDG monitor]", JSON.stringify(status)),
    onError: message => console.error("[BDG monitor]", message)
  });
  await monitor.run(controller.signal);
}
