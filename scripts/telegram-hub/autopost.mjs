/**
 * EarnReferIndia per-channel auto-poster (Node.js 20+, no dependencies).
 * Each channel has its own interval and its own message list (posted in rotation).
 * Secrets only from environment variables. Emergency stop: create a file named STOP next to this script.
 *
 *   node autopost.mjs check     -> verify bot is admin with posting rights in every channel
 *   node autopost.mjs run       -> start 24h posting (needs AUTO_POST_ENABLED=true)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const API = process.env.TELEGRAM_API_BASE || "https://api.telegram.org";
const TOKEN = process.env.EARNREFERINDIA_BOT_TOKEN;
const CONFIG = process.env.AUTOPOST_CONFIG || path.join(here, "autopost.config.json");
const STATE = process.env.AUTOPOST_STATE || path.join(here, "autopost-state.json");
const LOG = process.env.AUTOPOST_LOG || path.join(here, "autopost-log.jsonl");
const STOP = process.env.AUTOPOST_STOP || path.join(here, "STOP");
const sleep = ms => new Promise(r => setTimeout(r, ms));

function loadConfig() {
  const cfg = JSON.parse(fs.readFileSync(CONFIG, "utf8"));
  if (!Array.isArray(cfg.channels) || !cfg.channels.length) throw new Error("config: channels list is empty");
  for (const c of cfg.channels) {
    const seconds = Number(c.everySeconds);
    const minutes = Number(c.everyMinutes);
    if (!c.chat || !((Number.isFinite(seconds) && seconds > 0) || (Number.isFinite(minutes) && minutes > 0))) {
      throw new Error("config: each channel needs chat and a positive everySeconds or everyMinutes interval");
    }
    if (!Array.isArray(c.messages) || !c.messages.length) throw new Error(`config: ${c.chat} has no messages`);
    if (c.messages.some(m => /REPLACE_WITH/i.test(m))) throw new Error(`config: ${c.chat} still has placeholder text; add the approved messages`);
  }
  return cfg;
}
const readState = () => { try { return JSON.parse(fs.readFileSync(STATE, "utf8")); } catch { return { next: {} }; } };
const writeState = s => { fs.writeFileSync(STATE + ".tmp", JSON.stringify(s)); fs.renameSync(STATE + ".tmp", STATE); };
const log = rec => { const line = JSON.stringify({ at: new Date().toISOString(), ...rec }); fs.appendFileSync(LOG, line + "\n"); console.log(line); };

async function tg(method, body = {}) {
  const res = await fetch(`${API}/bot${TOKEN}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) { const e = new Error(data.description || `HTTP ${res.status}`); e.retryAfter = data.parameters?.retry_after; e.code = res.status; throw e; }
  return data.result;
}
async function canPost(chat) {
  const me = await tg("getMe");
  const m = await tg("getChatMember", { chat_id: chat, user_id: me.id });
  return m.status === "administrator" && m.can_post_messages === true;
}
async function check() {
  if (!TOKEN) throw new Error("EARNREFERINDIA_BOT_TOKEN is not set");
  const cfg = loadConfig();
  for (const c of cfg.channels) {
    try { console.log(c.chat, (await canPost(c.chat)) ? "OK posting permission" : "MISSING: make the bot admin with Post Messages"); }
    catch (e) { console.log(c.chat, "ERROR", e.message); }
  }
}
async function postOne(c, idx, state) {
  const text = c.messages[idx % c.messages.length];
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await tg("sendMessage", { chat_id: c.chat, text, disable_web_page_preview: true });
      log({ chat: c.chat, status: "sent", message_id: r.message_id, index: idx % c.messages.length, attempt });
      return true;
    } catch (e) {
      if (e.code === 429 && e.retryAfter) { log({ chat: c.chat, status: "rate_limited", retry_after: e.retryAfter }); await sleep((e.retryAfter + 1) * 1000); continue; }
      log({ chat: c.chat, status: "error", error: e.message, attempt });
      await sleep(attempt * 2000);
    }
  }
  return false;
}
async function run() {
  if (process.env.AUTO_POST_ENABLED !== "true") throw new Error("Auto-post is OFF. Set AUTO_POST_ENABLED=true only after the Owner approves.");
  if (!TOKEN) throw new Error("EARNREFERINDIA_BOT_TOKEN is not set");
  const cfg = loadConfig();
  const state = readState();
  state.counts ||= {};
  const now = Date.now();
  for (const c of cfg.channels) state.next[c.chat] ||= now;
  const intervalMs = c => Number(c.everySeconds) > 0 ? Number(c.everySeconds) * 1000 : Number(c.everyMinutes) * 60000;
  log({ status: "started", channels: cfg.channels.map(c => `${c.chat}/${Number(c.everySeconds) > 0 ? c.everySeconds + "s" : c.everyMinutes + "min"}`) });
  while (true) {
    if (fs.existsSync(STOP)) { log({ status: "stopped_by_STOP_file" }); return; }
    const t = Date.now();
    for (const c of cfg.channels) {
      if (t >= state.next[c.chat]) {
        const idx = state.counts[c.chat] || 0;
        const ok = await postOne(c, idx, state);
        if (ok) state.counts[c.chat] = idx + 1;
        state.next[c.chat] = ok ? Date.now() + intervalMs(c) : Date.now() + 15000;
        writeState(state);
      }
    }
    await sleep(500);
  }
}
const cmd = process.argv[2];
if (cmd === "check") await check();
else if (cmd === "run") await run();
else console.log("Usage: node autopost.mjs check | run");
