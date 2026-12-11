'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { verifyTelegramLogin } = require('../api/auth/telegram/verify.js');

function signedPayload(botToken, values) {
  const checkString = Object.keys(values).sort().map(key => key + '=' + values[key]).join('\n');
  const secret = crypto.createHash('sha256').update(botToken).digest();
  const hash = crypto.createHmac('sha256', secret).update(checkString).digest('hex');
  return { ...values, hash };
}

test('accepts a fresh Telegram Login Widget signature', () => {
  const now = 1_800_000_000;
  const payload = signedPayload('test-bot-token', {
    id: '123456789',
    auth_date: String(now),
    first_name: 'Test'
  });
  assert.equal(verifyTelegramLogin(payload, 'test-bot-token', now), true);
});

test('rejects a Telegram payload signed with another bot token', () => {
  const now = 1_800_000_000;
  const payload = signedPayload('correct-token', {
    id: '123456789',
    auth_date: String(now)
  });
  assert.equal(verifyTelegramLogin(payload, 'wrong-token', now), false);
});

test('rejects stale and future-dated Telegram payloads', () => {
  const now = 1_800_000_000;
  const stale = signedPayload('test-bot-token', { id: '123456789', auth_date: String(now - 301) });
  const future = signedPayload('test-bot-token', { id: '123456789', auth_date: String(now + 31) });
  assert.equal(verifyTelegramLogin(stale, 'test-bot-token', now), false);
  assert.equal(verifyTelegramLogin(future, 'test-bot-token', now), false);
});

test('rejects tampered Telegram identity fields', () => {
  const now = 1_800_000_000;
  const payload = signedPayload('test-bot-token', { id: '123456789', auth_date: String(now) });
  payload.id = '987654321';
  assert.equal(verifyTelegramLogin(payload, 'test-bot-token', now), false);
});
