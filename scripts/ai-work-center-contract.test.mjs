import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ui = readFileSync(new URL("../web/ai/index.html", import.meta.url), "utf8");
const api = readFileSync(new URL("../api/ai/[...path].js", import.meta.url), "utf8");

const uiFeatures = [...ui.matchAll(/<option value="([^"]+)"/g)].map((match) => match[1]);
const apiFeatureBlock = api.match(/const ALLOWED_TASKS = new Set\(\[([\s\S]*?)\]\);/);
assert.ok(apiFeatureBlock, "API allowlist must exist");
const apiFeatures = [...apiFeatureBlock[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);

test("AI Work Center exposes every API-supported feature exactly once", () => {
  assert.equal(uiFeatures.length, 19);
  assert.equal(new Set(uiFeatures).size, uiFeatures.length);
  assert.deepEqual([...uiFeatures].sort(), [...apiFeatures].sort());
});

test("training remains disabled until the Owner enables it server-side", () => {
  assert.match(ui, /<option value="staff_training" disabled>/);
  assert.match(api, /EARNREFER_AI_TRAINING_ENABLED !== "true"/);
});

test("fraud analysis is constrained to flag-only and Owner review", () => {
  assert.match(api, /actionMode: "flag_only"/);
  assert.match(api, /ownerApprovalRequired: true/);
});

test("Telegram alerts are drafts only and never auto-sent by this gateway", () => {
  assert.match(api, /deliveryMode: "draft_only"/);
  assert.match(api, /sendEnabled: false/);
});

test("AI Work Center /api/ai/tasks route maps to the backend v1 task endpoint", () => {
  assert.match(api, /incomingPath === "\/tasks" \? "\/v1\/ai\/tasks"/);
});

test("gateway applies a bounded JSON request parser and prompt length check", () => {
  assert.match(api, /sizeLimit: "16kb"/);
  assert.match(api, /prompt\.length > 6000/);
});

test("Android panel app includes the shared AI core library", () => {
  const appGradle = readFileSync(new URL("../app/build.gradle", import.meta.url), "utf8");
  assert.match(appGradle, /implementation project\(':ai-core'\)/);
});
