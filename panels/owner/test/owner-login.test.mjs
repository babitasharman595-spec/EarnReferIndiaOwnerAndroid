import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('Owner may optionally remember only the email, never the password', () => {
  assert.match(html, /id="rememberOwnerEmail"/);
  assert.match(html, /localStorage\.setItem\(['"]eri-owner-email['"]/);
  assert.match(html, /localStorage\.removeItem\(['"]eri-owner-email['"]/);
  assert.doesNotMatch(html, /localStorage\.setItem\(['"][^'"]*password/i);
});

test('Owner login keeps the existing secure role checks and persistent Supabase session', () => {
  assert.match(html, /persistSession\s*:\s*true/);
  assert.match(html, /u\.app_metadata\?\.role\s*!==\s*['"]owner['"]/);
  assert.match(html, /p\?\.role\s*!==\s*['"]owner['"]/);
});
