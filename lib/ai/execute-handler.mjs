import { validateAIRequest, isFeatureEnabled } from './request-policy.mjs';
const json = (res, status, body) => {
  res.setHeader?.('Cache-Control', 'no-store');
  res.setHeader?.('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(body);
};
export function createAIExecuteHandler({ fetchImpl = fetch, env = process.env } = {}) {
  return async function aiExecuteHandler(req, res) {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    if (env.VERCEL_ENV === 'production') return json(res, 403, { error: 'preview_only' });
    const authorization = req.headers?.authorization || '';
    const tokenMatch = authorization.match(/^Bearer\\s+(.+)$/i);
    if (!tokenMatch) return json(res, 401, { error: 'authentication_required' });
    const supabaseUrl = env.SUPABASE_URL;
    const supabaseAnonKey = env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) return json(res, 503, { error: 'auth_backend_not_configured' });
    let identityResponse;
    try {
      identityResponse = await fetchImpl(supabaseUrl.replace(/\\/+$/, '') + '/auth/v1/user', {
        method: 'GET',
        headers: { apikey: supabaseAnonKey, Authorization: 'Bearer ' + tokenMatch[1] }
      });
    } catch { return json(res, 502, { error: 'identity_service_unavailable' }); }
    if (!identityResponse.ok) return json(res, 401, { error: 'invalid_session' });
    let identity;
    try { identity = await identityResponse.json(); } catch { return json(res, 401, { error: 'invalid_session' }); }
    const role = String(identity?.app_metadata?.role || identity?.app_metadata?.app_role || '').toUpperCase();
    if (!identity?.id || !['OWNER', 'CUSTOMER', 'WORKER'].includes(role)) return json(res, 403, { error: 'verified_application_role_required' });
    const validation = validateAIRequest(req.body, role);
    if (!validation.ok) return json(res, validation.code === 'ROLE_NOT_ALLOWED' ? 403 : 400, { error: validation.code });
    if (!isFeatureEnabled(validation.featureId, env.EARNREFER_AI_ENABLED_FEATURES || '')) {
      return json(res, 423, { error: 'feature_disabled_by_owner', featureId: validation.featureId });
    }
    const gatewayToken = env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN;
    const model = env.AI_GATEWAY_MODEL;
    if (!gatewayToken || !model) return json(res, 503, { error: 'ai_provider_not_configured' });
    const systemPrompt = [
      'You are EarnReferIndia assistant. Reply in the requested language, preferably simple Hindi when language is hi.',
      'You are advisory only. Never claim to have changed accounts, paid commissions, sent messages, deleted or suspended users, deployed code, or changed security settings.',
      'Fraud and duplicate analysis is flag-only. A human Owner makes every final decision.',
      'Feature: ' + validation.featureId + '. Verified role: ' + role + '.'
    ].join(' ');
    let providerResponse;
    try {
      providerResponse = await fetchImpl('https://ai-gateway.vercel.sh/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + gatewayToken, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: 'Language: ' + validation.language + '\\n\\n' + validation.prompt }
          ],
          max_tokens: 800, temperature: 0.2, stream: false
        })
      });
    } catch { return json(res, 502, { error: 'ai_provider_unavailable' }); }
    if (!providerResponse.ok) {
      const status = [401, 402, 403, 429].includes(providerResponse.status) ? providerResponse.status : 502;
      return json(res, status, { error: 'ai_provider_request_failed', providerStatus: providerResponse.status });
    }
    let result;
    try { result = await providerResponse.json(); } catch { return json(res, 502, { error: 'invalid_ai_provider_response' }); }
    const output = result?.choices?.[0]?.message?.content;
    if (typeof output !== 'string' || !output.trim()) return json(res, 502, { error: 'empty_ai_provider_response' });
    return json(res, 200, {
      status: 'SUCCEEDED', featureId: validation.featureId, requestId: result.id || null,
      model: result.model || model, output: output.trim(), usage: result.usage || null, advisoryOnly: true
    });
  };
}
