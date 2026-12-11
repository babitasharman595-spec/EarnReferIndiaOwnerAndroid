const FEATURE_ROLES = Object.freeze({
  AI_WORK_CENTER: ['OWNER'], AI_DAILY_BUSINESS_REPORT: ['OWNER'],
  AI_REFERRAL_GROWTH_ANALYTICS: ['OWNER'], AI_FRAUD_DUPLICATE_DETECTION: ['OWNER'],
  AI_CUSTOMER_SUPPORT_ASSISTANT: ['OWNER', 'CUSTOMER'], AI_WORKER_HELP_ASSISTANT: ['OWNER', 'WORKER'],
  AUTOMATED_REMINDER_ENGINE: ['OWNER'], TELEGRAM_OWNER_ALERTS: ['OWNER'],
  AI_MULTILANGUAGE_SUPPORT: ['OWNER', 'CUSTOMER', 'WORKER'], AI_CAMPAIGN_CONTENT_ASSISTANT: ['OWNER'],
  AI_REFERRAL_LINK_CODE_ASSISTANT: ['OWNER', 'WORKER'], AI_COMMISSION_AUDIT_ASSISTANT: ['OWNER'],
  AI_APP_HEALTH_ERROR_ASSISTANT: ['OWNER'], AI_STAFF_TRAINING_KB: ['OWNER'],
  AI_TASK_ASSIGNMENT_FOLLOWUP: ['OWNER'], AI_COST_BUDGET_DASHBOARD: ['OWNER'],
  AI_PRIVACY_SECURITY_WATCH: ['OWNER'], AI_USER_FEEDBACK_ANALYSIS: ['OWNER'],
  AI_RETENTION_REENGAGEMENT: ['OWNER'], AI_FORECAST_BUSINESS_PLANNING: ['OWNER']
});
export function validateAIRequest(input, verifiedRole) {
  const featureId = typeof input?.featureId === 'string' ? input.featureId.trim().toUpperCase() : '';
  const prompt = typeof input?.prompt === 'string' ? input.prompt.trim() : '';
  const language = typeof input?.language === 'string' && input.language.trim() ? input.language.trim().slice(0, 16) : 'hi';
  if (!Object.hasOwn(FEATURE_ROLES, featureId)) return { ok: false, code: 'UNKNOWN_FEATURE' };
  if (!FEATURE_ROLES[featureId].includes(verifiedRole)) return { ok: false, code: 'ROLE_NOT_ALLOWED' };
  if (!prompt) return { ok: false, code: 'INVALID_PROMPT' };
  if (prompt.length > 4000) return { ok: false, code: 'PROMPT_TOO_LONG' };
  return { ok: true, featureId, prompt, language };
}
export function isFeatureEnabled(featureId, enabledFeatures = '') {
  return enabledFeatures.split(',').map(value => value.trim().toUpperCase()).filter(Boolean).includes(featureId);
}
