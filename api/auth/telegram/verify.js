'use strict';

const ALLOWED_ROLES = new Set(['owner', 'customer', 'worker']);
const ROLE_PATHS = {
  owner: ['/', '/panels/owner/index.html'],
  customer: ['/', '/panels/customer/index.html'],
  worker: ['/', '/panels/worker/index.html']
};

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
    const allowedOrigins = String(env.TELEGRAM_LOGIN_GATEWAY_ORIGINS || '')
      .split(',').map(value => value.trim()).filter(Boolean);
    if (!origin || !allowedOrigins.includes(origin)) {
      return sendJson(res, 403, { error: 'gateway_origin_not_allowed' });
    }
    const botToken = env.TELEGRAM_BOT_TOKEN;
    const supabaseUrl = String(env.SUPABASE_URL || '').replace(/\/$/, '');
    const gatewaySecret = env.OWNER_PANEL_API_SECRET;
    if (!botToken || !supabaseUrl || !gatewaySecret) {
      return sendJson(res, 503, { error: 'telegram_login_not_configured' });
    }
    let body;
    try { body = await readJson(req); }
    catch (_) { return sendJson(res, 400, { error: 'invalid_request' }); }

    const role = String(body.role || '');
    const returnTo = String(body.return_to || '');
    let returnUrl;
    try { returnUrl = new URL(returnTo); }
    catch (_) { return sendJson(res, 400, { error: 'invalid_return_url' }); }
    const returnOrigins = String(env.TELEGRAM_LOGIN_RETURN_ORIGINS || '')
      .split(',').map(value => value.trim()).filter(Boolean);
    if (!ALLOWED_ROLES.has(role) || !ROLE_PATHS[role]?.includes(returnUrl.pathname) ||
        !returnOrigins.includes(returnUrl.origin) || returnUrl.search || returnUrl.hash) {
      return sendJson(res, 403, { error: 'return_origin_not_allowed' });
    }

    try {
      const response = await fetchImpl(supabaseUrl + '/functions/v1/telegram-login-verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'sb_publishable_zBAvuD0FfyAZsvSMFDWH3w_Q8IzEFQx',
          'x-owner-panel-secret': gatewaySecret
        },
        body: JSON.stringify({
          role,
          telegram: body.telegram,
          return_to: returnUrl.origin + returnUrl.pathname,
          bot_token: botToken
        })
      });
      const payload = await response.json().catch(() => ({ error: 'invalid_gateway_response' }));
      return sendJson(res, response.status, payload);
    } catch (_) {
      return sendJson(res, 503, { error: 'telegram_login_service_unavailable' });
    }
  };
}

const handler = createTelegramVerifyHandler();
handler.createTelegramVerifyHandler = createTelegramVerifyHandler;
module.exports = handler;
