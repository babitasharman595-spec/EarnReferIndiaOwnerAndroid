/**
 * EarnReferIndia Telegram Multi-Bot Hub
 * Node.js 20+; credentials are read only from environment variables.
 * One primary bot posts per channel; Rosie is fallback to prevent duplicate copies.
 */
import fs from "node:fs";
import path from "node:path";

const API = "https://api.telegram.org";
const STATE_FILE = process.env.STATE_FILE || "./telegram-hub-state.json";
const INTERVAL_MS = Number(process.env.AUTO_POST_INTERVAL_MINUTES || 150) * 60_000;

const channels = (process.env.TELEGRAM_CHANNELS || [
  "@ONLINETIPSANDT",
  "@Earn_Refer_India",
  "@EarnReferIndiaUpdates",
  "@EarnReferIndiaOffers63",
  "@EarnReferIndiaWorkers",
  "@EarnReferIndiaCustomers36",
  "@EarnReferIndiaCustomers"
].join(",")).split(",").map(s => s.trim()).filter(Boolean);

const AUTO_POST_ENABLED = process.env.AUTO_POST_ENABLED === "true";
const ALLOW_BROADCAST = process.env.ALLOW_BROADCAST === "true";

const bots = [
  { name: "EarnReferIndia", token: process.env.EARNREFERINDIA_BOT_TOKEN },
  { name: "Rosie", token: process.env.ROSIE_BOT_TOKEN }
].filter(b => Boolean(b.token));

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, "utf8")); }
  catch { return { welcomed: {}, sent: {} }; }
}
function writeState(state) {
  const tmp = STATE_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, STATE_FILE);
}
async function telegram(bot, method, body = {}) {
  const response = await fetch(`${API}/bot${bot.token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.description || `Telegram HTTP ${response.status}`);
  return data.result;
}
async function canPost(bot, channel) {
  const me = await telegram(bot, "getMe");
  const member = await telegram(bot, "getChatMember", { chat_id: channel, user_id: me.id });
  return member.status === "administrator" && member.can_post_messages === true;
}
async function sendOnce(channel, text, key) {
  const state = readState();
  if (state.sent[key]?.[channel]) return { channel, status: "Already sent" };
  let lastError = "No bot is configured";
  for (const bot of bots) {
    try {
      if (!(await canPost(bot, channel))) {
        lastError = `${bot.name}: administrator or posting permission is missing`;
        continue;
      }
      const result = await telegram(bot, "sendMessage", {
        chat_id: channel, text, disable_web_page_preview: true
      });
      state.sent[key] ||= {};
      state.sent[key][channel] = {
        bot: bot.name, message_id: result.message_id, date: result.date
      };
      writeState(state);
      return { channel, status: "Sent", bot: bot.name, message_id: result.message_id };
    } catch (error) { lastError = `${bot.name}: ${error.message}`; }
  }
  return { channel, status: "Blocked", reason: lastError };
}
async function broadcast(text, key = `post-${Date.now()}`) {
  if (!ALLOW_BROADCAST) throw new Error("Broadcast is disabled. Owner must explicitly enable ALLOW_BROADCAST=true.");
  const results = [];
  for (const channel of channels) results.push(await sendOnce(channel, text, key));
  console.log(JSON.stringify(results, null, 2));
}
async function check() {
  for (const channel of channels) {
    const rights = [];
    for (const bot of bots) {
      try { rights.push(`${bot.name}: ${await canPost(bot, channel) ? "posting permission available" : "administrator permission missing"}`); }
      catch (e) { rights.push(`${bot.name}: ${e.message}`); }
    }
    console.log(channel, rights.join(" | "));
  }
}
const [command, ...args] = process.argv.slice(2);
if (command === "check") {
  await check();
} else if (command === "post") {
  const [channel, ...words] = args;
  if (!channel || !words.length) throw new Error("Usage: node index.mjs post @channel message");
  console.log(await sendOnce(channel, words.join(" "), `manual-${Date.now()}`));
} else if (command === "welcome") {
  const [channel, ...words] = args;
  if (!channel || !words.length) throw new Error("Usage: node index.mjs welcome @channel welcome-message");
  const state = readState();
  if (state.welcomed[channel]) throw new Error("A welcome message was already sent for this channel; duplicate prevented.");
  const result = await sendOnce(channel, words.join(" "), "welcome");
  if (result.status === "Sent") {
    state.welcomed[channel] = { at: new Date().toISOString(), message_id: result.message_id };
    writeState(state);
  }
  console.log(result);
} else if (command === "broadcast") {
  const text = args.join(" ");
  if (!text) throw new Error("Usage: node index.mjs broadcast message");
  await broadcast(text);
} else if (command === "schedule") {
  if (!AUTO_POST_ENABLED) throw new Error("Auto-post is disabled. Set AUTO_POST_ENABLED=true only after Owner approval and permission tests.");
  const text = process.env.AUTO_POST_TEXT;
  if (!text) throw new Error("AUTO_POST_TEXT is empty; scheduled posting requires approved content.");
  console.log(`Auto-post scheduler started; interval: ${Number(process.env.AUTO_POST_INTERVAL_MINUTES || 150)} minutes`);
  await broadcast(text, `scheduled-${new Date().toISOString().slice(0, 16)}`);
  setInterval(() => broadcast(text, `scheduled-${new Date().toISOString().slice(0, 16)}`).catch(console.error), INTERVAL_MS);
} else {
  console.log("Commands: check | post | welcome | broadcast | schedule");
}
