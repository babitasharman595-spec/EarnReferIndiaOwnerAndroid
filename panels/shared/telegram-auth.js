import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.56.0/+esm';

const SUPABASE_URL = 'https://ravksityhiteskvmwqmf.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zBAvuD0FfyAZsvSMFDWH3w_Q8IzEFQx';
const BOT_USERNAME = 'EarnReferIndiaBot';
const ALLOWED_ROLES = new Set(['owner', 'customer', 'worker']);

export function createTelegramAuth(role, options = {}) {
  if (!ALLOWED_ROLES.has(role)) throw new Error('Unsupported EarnReferIndia role');
  const client = options.client || createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  function statusElement() {
    return document.getElementById('loginError') ||
      document.getElementById('status') ||
      document.getElementById('telegramLoginStatus');
  }

  async function signIn() {
    const hostId = 'eri-telegram-widget-' + role;
    let host = document.getElementById(hostId);
    if (!host) {
      host = document.createElement('div');
      host.id = hostId;
      const button = document.getElementById('telegramLoginBtn') ||
        document.getElementById('loginBtn');
      if (button?.parentNode) button.parentNode.insertBefore(host, button.nextSibling);
      else document.body.appendChild(host);
    }
    host.innerHTML = '';
    const status = statusElement();
    if (status) status.textContent = 'Telegram पहचान की प्रतीक्षा है…';

    window.onEarnReferTelegramAuth = async (telegramUser) => {
      if (status) status.textContent = 'Telegram पहचान सत्यापित हो रही है…';
      try {
        const returnTo = options.redirectTo || window.location.origin + window.location.pathname;
        const response = await fetch('/api/auth/telegram/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role, telegram: telegramUser, return_to: returnTo })
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.action_link) {
          throw new Error(payload.error || 'Telegram Login अभी उपलब्ध नहीं है।');
        }
        if (status) status.textContent = 'सत्यापन पूरा। Owner Panel खोला जा रहा है…';
        window.location.assign(payload.action_link);
      } catch (error) {
        if (status) status.textContent = 'Telegram Login: ' + (error?.message || 'सत्यापन नहीं हो सका।');
        const button = document.getElementById('telegramLoginBtn') || document.getElementById('loginBtn');
        if (button) button.disabled = false;
      }
    };

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.dataset.telegramLogin = BOT_USERNAME;
    script.dataset.size = 'large';
    script.dataset.userpic = 'false';
    script.dataset.requestAccess = 'write';
    script.dataset.onauth = 'onEarnReferTelegramAuth(user)';
    host.appendChild(script);
  }

  async function getVerifiedUser() {
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData?.session?.user) return null;
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    const user = data?.user;
    if (!user) return null;

    const { data: profile, error: profileError } = await client
      .from('profiles').select('id, role, display_name').eq('id', user.id).maybeSingle();
    if (profileError) throw profileError;
    if (!profile) throw new Error('EarnReferIndia profile नहीं मिला।');

    let roleAllowed = profile.role === role;
    if (role === 'worker' && !roleAllowed) {
      const { data: worker, error: workerError } = await client
        .from('workers').select('id').eq('auth_user_id', user.id).maybeSingle();
      if (workerError) throw workerError;
      roleAllowed = !!worker && profile.role === 'customer';
    }
    if (!roleAllowed) {
      await client.auth.signOut();
      throw new Error('यह खाता इस Panel के लिए अधिकृत नहीं है।');
    }

    const { data: link, error: linkError } = await client
      .from('telegram_login_identities')
      .select('auth_user_id, role, is_active')
      .eq('auth_user_id', user.id)
      .eq('role', role)
      .eq('is_active', true)
      .maybeSingle();
    if (linkError) throw linkError;
    if (!link) {
      await client.auth.signOut();
      throw new Error('Telegram Owner पहचान इस खाते से लिंक नहीं है।');
    }

    if (role === 'customer') {
      const { data: customer, error: customerError } = await client
        .from('customers').select('id').eq('auth_user_id', user.id).maybeSingle();
      if (customerError) throw customerError;
      if (!customer) { await client.auth.signOut(); throw new Error('Customer profile लिंक नहीं है।'); }
    }
    if (role === 'worker') {
      const { data: worker, error: workerError } = await client
        .from('workers').select('id').eq('auth_user_id', user.id).maybeSingle();
      if (workerError) throw workerError;
      if (!worker) { await client.auth.signOut(); throw new Error('Worker profile लिंक नहीं है।'); }
    }
    return { user, profile, telegramSubject: null };
  }

  async function signOut() {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    window.location.replace(options.loginPath || window.location.pathname);
  }

  return { client, signIn, getVerifiedUser, signOut };
}
