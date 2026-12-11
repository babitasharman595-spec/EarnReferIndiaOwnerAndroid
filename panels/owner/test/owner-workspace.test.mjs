import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const script = await readFile(new URL('../app.mjs', import.meta.url), 'utf8');

test('Owner workspace exposes nine main pages plus a separate AI Control Center', () => {
  for (const label of ['Overview','Customers','Workers','Business Model 1','Business Model 2','Business Model 3','Telegram & YouTube','Facebook & Video','Tools & Backup','AI Control Center']) {
    assert.ok(html.includes(label), 'missing page: ' + label);
    assert.ok(script.includes(label), 'script missing page: ' + label);
  }
});

test('Three business models allocate exactly five visible device slots each', () => {
  assert.match(html, /Array\.from\(\{length:5\}/);
  assert.match(html, /start=\(modelNo-1\)\*5\+1/);
  assert.match(html, /Setup pending/);
});

test('AI Control Center requires Owner session and fails closed if backend is unavailable', () => {
  assert.match(html, /sb\.auth\.getSession\(\)/);
  assert.match(html, /session\?\.access_token/);
  assert.match(html, /fetch\('\/api\/ai\/tasks'/);
  assert.match(html, /Backend configured होने तक यह सुविधा बंद रहेगी/);
});

test('Existing operations remain reachable from Owner Home', () => {
  for (const label of ['Registrations','Leads','Commissions','Notes','Channels']) {
    assert.ok(html.includes('data-tab="' + label + '"'), 'missing operations shortcut: ' + label);
  }
});

test('Owner email convenience never persists password and role gates remain', () => {
  assert.match(html, /id="rememberOwnerEmail"/);
  assert.match(html, /localStorage\.setItem\('eri-owner-email'/);
  assert.doesNotMatch(html + script, /localStorage\.setItem\(['"][^'"]*password/i);
  assert.match(script, /u\.app_metadata\?\.role!=='owner'/);
  assert.match(script, /p\?\.role!=='owner'/);
  assert.match(script, /persistSession:true/);
});

test('AI proxy maps the Owner task endpoint to the approved backend route', async () => {
  const proxy = await readFile(new URL('../../../api/ai/[...path].js', import.meta.url), 'utf8');
  assert.match(proxy, /requestedPath/);
  assert.match(proxy, /"\/v1\/ai"\s*\+/);
  assert.match(proxy, /path\.startsWith\("\/v1\/ai\/"\)/);
});
