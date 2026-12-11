import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAIRequest, isFeatureEnabled } from '../../lib/ai/request-policy.mjs';
test('rejects unknown feature IDs', () => assert.equal(validateAIRequest({ featureId: 'NOT_A_FEATURE', prompt: 'hello' }, 'OWNER').code, 'UNKNOWN_FEATURE'));
test('rejects roles not permitted for the feature', () => assert.equal(validateAIRequest({ featureId: 'AI_WORK_CENTER', prompt: 'hello' }, 'CUSTOMER').code, 'ROLE_NOT_ALLOWED'));
test('rejects blank and overlong prompts', () => {
  assert.equal(validateAIRequest({ featureId: 'AI_WORK_CENTER', prompt: '   ' }, 'OWNER').code, 'INVALID_PROMPT');
  assert.equal(validateAIRequest({ featureId: 'AI_WORK_CENTER', prompt: 'x'.repeat(4001) }, 'OWNER').code, 'PROMPT_TOO_LONG');
});
test('allows registered feature-role pairs and normalizes language', () => {
  assert.deepEqual(validateAIRequest({ featureId: 'ai_customer_support_assistant', prompt: 'नमस्ते', language: ' hi ' }, 'CUSTOMER'),
    { ok: true, featureId: 'AI_CUSTOMER_SUPPORT_ASSISTANT', prompt: 'नमस्ते', language: 'hi' });
});
test('keeps fraud detection owner-only', () => assert.equal(validateAIRequest({ featureId: 'AI_FRAUD_DUPLICATE_DETECTION', prompt: 'review' }, 'WORKER').code, 'ROLE_NOT_ALLOWED'));
test('feature activation is explicit and disabled by default', () => {
  assert.equal(isFeatureEnabled('AI_WORK_CENTER', ''), false);
  assert.equal(isFeatureEnabled('AI_WORK_CENTER', 'AI_CUSTOMER_SUPPORT_ASSISTANT, AI_WORK_CENTER'), true);
});
