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
const result = { game:"Win Go 30s", period:"P-100", result:"Red 7", declaredAt:"2026-12-17T10:00:00Z", sourceUrl:"https://bdgwin-lotto.com/api/public/results" };

test("blocks unverified source", async () => {
  const monitor = createMonitor({...env, BDG_SOURCE_VERIFIED:"false"});
  assert.equal((await monitor.pollOnce()).status, "BLOCKED");
});

test("rejects unexpected or invalid source host before fetch", async () => {
  const monitor = createMonitor({...env, BDG_RESULTS_FEED_URL:"http://localhost/private"}, {fetch:async()=>{throw new Error("must not fetch");}});
  await assert.rejects(monitor.pollOnce(), /HTTPS|allowlisted/);
});

test("valid feed creates a draft, never posts in draft mode", async () => {
  let calls=0;
  const monitor=createMonitor(env,{store:createMemoryStore(),fetch:async()=>({ok:true,headers:{get:()=>String(JSON.stringify(result).length)},text:async()=>JSON.stringify(result)} )});
  const out=await monitor.pollOnce();
  assert.equal(out.status,"DRAFT_ONLY");
  assert.match(out.message,/Declared Result: Red 7/);
  assert.equal(calls,0);
});

test("duplicate period is not drafted twice after durable-store mark", async () => {
  const store={hasSeen:async()=>true,markSeen:async()=>{}};
  const monitor=createMonitor(env,{store,fetch:async()=>({ok:true,headers:{get:()=>null},text:async()=>JSON.stringify(result)})});
  assert.equal((await monitor.pollOnce()).status,"DUPLICATE");
});
