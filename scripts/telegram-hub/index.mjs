/**
 * EarnReferIndia Telegram Multi-Bot Hub
 * Node.js 20+; Hindi comments; credentials are read only from environment variables.
 * One primary bot posts per channel; Rosie is fallback to prevent duplicate copies.
 */
import fs from "node:fs";
import path from "node:path";

const API = "https://api.telegram.org";
const STATE_FILE = process.env.STATE_FILE || "./telegram-hub-state.json";
const INTERVAL_MS = Number(process.env.AUTO_POST_INTERVAL_MINUTES || 150) * 60_000;

const channels = (process.env.TELEGRAM_CHANNELS || [
  "@ONLINETIPSANDT",
  "@EarnReferIndia",
  "@EarnReferIndiaUpdates",
  "@EarnReferIndiaOffers63",
  "@EarnReferIndiaWorkers",
  "@EarnReferIndiaCustomers36",
  "@EarnReferIndiaCustomers"
].join(",")).split(",").map(s => s.trim()).filter(Boolean);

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
  if (state.sent[key]?.[channel]) return { channel, status: "पहले भेजा जा चुका है" };
  let lastError = "कोई बॉट उपलब्ध नहीं";
  for (const bot of bots) {
    try {
      if (!(await canPost(bot, channel))) {
        lastError = `${bot.name}: व्यवस्थापक/संदेश अनुमति नहीं`;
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
      return { channel, status: "भेजा गया", bot: bot.name, message_id: result.message_id };
    } catch (error) { lastError = `${bot.name}: ${error.message}`; }
  }
  return { channel, status: "रुका हुआ", कारण: lastError };
}
async function broadcast(text, key = `post-${Date.now()}`) {
  const results = [];
  for (const channel of channels) results.push(await sendOnce(channel, text, key));
  console.log(JSON.stringify(results, null, 2));
}
async function check() {
  for (const channel of channels) {
    const rights = [];
    for (const bot of bots) {
      try { rights.push(`${bot.name}: ${await canPost(bot, channel) ? "पोस्ट अनुमति उपलब्ध" : "व्यवस्थापक अनुमति नहीं"}`); }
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
  if (!channel || !words.length) throw new Error("उपयोग: node index.mjs post @channel संदेश");
  console.log(await sendOnce(channel, words.join(" "), `manual-${Date.now()}`));
} else if (command === "welcome") {
  const [channel, ...words] = args;
  if (!channel || !words.length) throw new Error("उपयोग: node index.mjs welcome @channel स्वागत-संदेश");
  const state = readState();
  if (state.welcomed[channel]) throw new Error("इस चैनल के लिए स्वागत संदेश इस हब से पहले भेजा जा चुका है; दोहराव रोका गया।");
  const result = await sendOnce(channel, words.join(" "), "welcome");
  if (result.status === "भेजा गया") {
    state.welcomed[channel] = { at: new Date().toISOString(), message_id: result.message_id };
    writeState(state);
  }
  console.log(result);
} else if (command === "broadcast") {
  const text = args.join(" ");
  if (!text) throw new Error("उपयोग: node index.mjs broadcast संदेश");
  await broadcast(text);
} else if (command === "schedule") {
  const text = process.env.AUTO_POST_TEXT;
  if (!text) throw new Error("AUTO_POST_TEXT खाली है; बिना स्वीकृत सामग्री के स्वचालित प्रकाशन शुरू नहीं होगा।");
  console.log(`स्वचालित प्रकाशन शुरू; अंतराल: ${Number(process.env.AUTO_POST_INTERVAL_MINUTES || 150)} मिनट`);
  await broadcast(text, `scheduled-${new Date().toISOString().slice(0, 16)}`);
  setInterval(() => broadcast(text, `scheduled-${new Date().toISOString().slice(0, 16)}`).catch(console.error), INTERVAL_MS);
} else {
  console.log("आदेश: check | post | welcome | broadcast | schedule");
}
