import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.56.0/+esm';

const SUPABASE_URL = 'https://ravksityhiteskvmwqmf.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zBAvuD0FfyAZsvSMFDWH3w_Q8IzEFQx';
const PROVIDER = 'custom:telegram';
const ALLOWED_ROLES = new Set(['owner', 'customer', 'worker']);

export function createTelegramAuth(role, options = {}) {
  if (!ALLOWED_ROLES.has(role)) throw new Error('Unsupported EarnReferIndia role');
  const client = options.client || createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  async function signIn() {
    const redirectTo = new URL(options.redirectTo || window.location.href);
    const { error } = await client.auth.signInWithOAuth({
      provider: PROVIDER,
      options: { redirectTo: redirectTo.href, scopes: 'openid profile' }
    });
    if (error) throw error;
  }

  async function getVerifiedUser() {
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    const user = data?.user;
    if (!user) return null;

    const { data: profile, error: profileError } = await client
      .from('profiles').select('id, role, display_name').eq('id', user.id).maybeSingle();
    if (profileError) throw profileError;
    if (!profile || profile.role !== role) {
      await client.auth.signOut();
      throw new Error('यह Telegram खाता इस पैनल की भूमिका से जुड़ा नहीं है।');
    }

    const identities = user.identities || [];
    const telegramIdentity = identities.find(item =>
      item.provider === PROVIDER || item.provider === 'telegram'
    );
    if (!telegramIdentity) {
      await client.auth.signOut();
      throw new Error('Telegram पहचान सत्यापित नहीं हुई।');
    }
    return { user, profile, telegramSubject: telegramIdentity.identity_data?.sub || telegramIdentity.id };
  }

  async function signOut() {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    window.location.replace(options.loginPath || window.location.pathname);
  }

  return { client, signIn, getVerifiedUser, signOut };
}
