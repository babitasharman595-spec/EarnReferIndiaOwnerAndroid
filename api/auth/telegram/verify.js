'use strict';

const crypto = require('node:crypto');

const ALLOWED_ROLES = new Set(['owner', 'customer', 'worker']);
const MAX_AUTH_AGE_SECONDS = 300;
const ROLE_PATHS = { owner: ['/', '/panels/owner/index.html'], customer: ['/', '/panels/customer/index.html'], worker: ['/', '/panels/worker/index.html'] };

function verifyTelegramLogin(data, botToken, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const { hash, auth_date, id } = data;
  if (typeof hash !== 'string' || !/^[a-f0-9]{64}$/i.test(hash)) return false;
  if (!/^\d+$/.test(String(auth_date || '')) || !/^\d+$/.test(String(id || ''))) return false;
  const age = nowSeconds - Number(auth_date);
  if (age < -30 || age > MAX_AUTH_AGE_SECONDS) return false;

  const checkString = Object.keys(data)
    .filter(key => key !== 'hash' && data[key] !== undefined && data[key] !== null)
    .sort()
    .map(key => key + '=' + String(data[key]))
    .join('\n');
  const secret = crypto.createHash('sha256').update(botToken).digest();
  const expected = crypto.createHmac('sha256', secret).update(checkString).digest();
  const supplied = Buffer.from(hash, 'hex');
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.end(JSON.stringify(payload));
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 16 * 1024) throw new Error('payload_too_large');
  }
  return JSON.parse(raw || '{}');
}

function createTelegramVerifyHandler(env = process.env, fetchImpl = fetch) {
  return async function telegramVerify(req, res) {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return sendJson(res, 405, { error: 'method_not_allowed' });
    }

    const origin = req.headers.origin || '';
    const gatewayOrigins = String(env.TELEGRAM_LOGIN_GATEWAY_ORIGINS || env.TELEGRAM_LOGIN_ALLOWED_ORIGIN || '')
      .split(',').map(value => value.trim()).filter(Boolean);
    if (!origin || !gatewayOrigins.includes(origin)) {
      return sendJson(res, 403, { error: 'gateway_origin_not_allowed' });
    }

    const botToken = env.TELEGRAM_BOT_TOKEN;
    const supabaseUrl = env.SUPABASE_URL;
    const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
    if (!botToken || !supabaseUrl || !serviceKey) {
      return sendJson(res, 503, { error: 'telegram_login_not_configured' });
    }

    let body;
    try { body = await readJson(req); }
    catch (_) { return sendJson(res, 400, { error: 'invalid_request' }); }

    const role = String(body.role || '');
    const telegram = body.telegram;
    const returnTo = String(body.return_to || origin + '/');
    let returnUrl;
    try { returnUrl = new URL(returnTo); } catch (_) { return sendJson(res, 400, { error: 'invalid_return_url' }); }
    const returnOrigins = String(env.TELEGRAM_LOGIN_RETURN_ORIGINS || origin)
      .split(',').map(value => value.trim()).filter(Boolean);
    if (!returnOrigins.includes(returnUrl.origin) || !ROLE_PATHS[role]?.includes(returnUrl.pathname) || returnUrl.search || returnUrl.hash) {
      return sendJson(res, 403, { error: 'return_origin_not_allowed' });
    }
    if (!ALLOWED_ROLES.has(role) || !verifyTelegramLogin(telegram, botToken)) {
      return sendJson(res, 401, { error: 'telegram_identity_not_verified' });
    }

    const base = supabaseUrl.replace(/\/$/, '');
    const headers = {
      apikey: serviceKey,
      Authorization: 'Bearer ' + serviceKey,
      'Content-Type': 'application/json'
    };

    try {
      const identityUrl = base + '/rest/v1/telegram_login_identities'
        + '?select=auth_user_id,role,is_active'
        + '&telegram_user_id=eq.' + encodeURIComponent(String(telegram.id))
        + '&role=eq.' + encodeURIComponent(role)
        + '&is_active=eq.true&limit=2';
      const identityResponse = await fetchImpl(identityUrl, { headers });
      if (!identityResponse.ok) return sendJson(res, 503, { error: 'telegram_identity_lookup_failed' });
      const identities = await identityResponse.json();
      if (!Array.isArray(identities) || identities.length !== 1 || !identities[0].auth_user_id) {
        return sendJson(res, 403, { error: 'telegram_account_not_linked' });
      }

      const profileUrl = base + '/rest/v1/profiles?select=id,role'
        + '&id=eq.' + encodeURIComponent(identities[0].auth_user_id) + '&limit=1';
      const profileResponse = await fetchImpl(profileUrl, { headers });
      if (!profileResponse.ok) return sendJson(res, 503, { error: 'profile_lookup_failed' });
      const profiles = await profileResponse.json();
      if (!Array.isArray(profiles) || profiles.length !== 1) {
        return sendJson(res, 403, { error: 'panel_role_mismatch' });
      }
      let roleAllowed = profiles[0].role === role;
      if (role === 'worker' && !roleAllowed) {
        const workerUrl = base + '/rest/v1/workers?select=id'
          + '&auth_user_id=eq.' + encodeURIComponent(identities[0].auth_user_id) + '&limit=1';
        const workerResponse = await fetchImpl(workerUrl, { headers });
        if (!workerResponse.ok) return sendJson(res, 503, { error: 'worker_profile_lookup_failed' });
        const workers = await workerResponse.json();
        roleAllowed = Array.isArray(workers) && workers.length === 1;
      }
      if (!roleAllowed) return sendJson(res, 403, { error: 'panel_role_mismatch' });

      const authUserResponse = await fetchImpl(base + '/auth/v1/admin/users/' + encodeURIComponent(identities[0].auth_user_id), { headers });
      if (!authUserResponse.ok) return sendJson(res, 503, { error: 'auth_user_lookup_failed' });
      const authUser = await authUserResponse.json();
      if (!authUser?.email) return sendJson(res, 403, { error: 'linked_auth_email_missing' });

      const linkResponse = await fetchImpl(base + '/auth/v1/admin/generate_link', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type: 'magiclink',
          email: authUser.email,
          options: { redirectTo: returnUrl.origin + returnUrl.pathname }
        })
      });
      if (!linkResponse.ok) return sendJson(res, 503, { error: 'login_link_generation_failed' });
      const linkData = await linkResponse.json();
      const actionLink = linkData?.properties?.action_link;
      if (typeof actionLink !== 'string' || !actionLink.startsWith(base + '/auth/v1/')) {
        return sendJson(res, 503, { error: 'login_link_unavailable' });
      }
      return sendJson(res, 200, { ok: true, action_link: actionLink, role });
    } catch (_) {
      return sendJson(res, 503, { error: 'telegram_login_service_unavailable' });
    }
  };
}

const handler = createTelegramVerifyHandler();
handler.createTelegramVerifyHandler = createTelegramVerifyHandler;
handler.verifyTelegramLogin = verifyTelegramLogin;
module.exports = handler;
