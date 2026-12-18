import test from "node:test";
import assert from "node:assert/strict";
import { createMonitor, createMemoryStore } from "../src/index.mjs";

const env = {
  BDG_RESULTS_FEED_URL: "https://bdgwin-lotto.com/api/public/results",
  BDG_SOURCE_HOST_ALLOWLIST: "bdgwin-lotto.com",
  BDG_SOURCE_VERIFIED: "true",
  BDG_AUTO_POST: "false",
  BDG_POLL_MS: "30000"
};
const makeResult = (game = "Win Go 30s") => ({
  game, period: "P-100", result: "Red 7",
  declaredAt: "2026-12-17T10:00:00Z",
  sourceUrl: "https://bdgwin-lotto.com/api/public/results"
});
const mockFetch = payload => async () => ({
  ok: true,
  headers: { get: () => String(JSON.stringify(payload).length) },
  text: async () => JSON.stringify(payload)
});

test("blocks unverified source", async () => {
  const monitor = createMonitor({ ...env, BDG_SOURCE_VERIFIED: "false" });
  assert.equal((await monitor.pollOnce()).status, "BLOCKED");
});

test("rejects non-HTTPS or non-allowlisted feed before fetch", async () => {
  const monitor = createMonitor({ ...env, BDG_RESULTS_FEED_URL: "http://localhost/private" }, {
    fetch: async () => { throw new Error("must not fetch"); }
  });
  await assert.rejects(monitor.pollOnce(), /HTTPS|allowlisted/);
});

test("formats 30-second result and support ID without posting", async () => {
  const monitor = createMonitor(env, { fetch: mockFetch(makeResult()), store: createMemoryStore() });
  const out = await monitor.pollOnce();
  assert.equal(out.status, "DRAFT_ONLY");
  assert.match(out.message, /Game: Win Go 30s/);
  assert.match(out.message, /Result: Red 7/);
  assert.match(out.message, /Telegram Support: @ONLINEWORKSuppor/);
});

test("routes one-minute result to the one-minute channel in draft", async () => {
  const monitor = createMonitor(env, { fetch: mockFetch(makeResult("Win Go 1Min")) });
  const out = await monitor.pollOnce();
  assert.equal(out.status, "DRAFT_ONLY");
  assert.match(out.message, /Game: Win Go 1Min/);
});

test("rejects unsupported game periods instead of mislabeling them", async () => {
  const monitor = createMonitor(env, { fetch: mockFetch(makeResult("Win Go 3Min")) });
  await assert.rejects(monitor.pollOnce(), /only Win Go 30s and Win Go 1Min/);
});

test("does not draft a duplicate period", async () => {
  const store = { hasSeen: async () => true, markSeen: async () => {} };
  const monitor = createMonitor(env, { fetch: mockFetch(makeResult()), store });
  assert.equal((await monitor.pollOnce()).status, "DUPLICATE");
});

test("routes verified live result through shared Telegram bridge sender", async () => {
  const deliveries = [];
  const liveEnv = { ...env, BDG_AUTO_POST: "true", TELEGRAM_BOT_TOKEN: "server-side-test-token" };
  const monitor = createMonitor(liveEnv, {
    fetch: mockFetch(makeResult("Win Go 30s")),
    sendTelegramMessage: async (chatId, message) => {
      deliveries.push({ chatId, message });
      return { ok: true, messageId: 9876 };
    }
  });
  const out = await monitor.pollOnce();
  assert.equal(out.status, "POSTED");
  assert.equal(out.channel, "@Earn_Refer_India");
  assert.equal(out.messageId, 9876);
  assert.equal(deliveries.length, 1);
  assert.equal(deliveries[0].chatId, "@Earn_Refer_India");
  assert.match(deliveries[0].message, /Game: Win Go 30s/);
});
