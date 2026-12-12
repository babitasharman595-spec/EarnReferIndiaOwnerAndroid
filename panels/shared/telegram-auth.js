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
    if (!profile) {
      await client.auth.signOut();
      throw new Error('EarnReferIndia profile नहीं मिला।');
    }

    // Customer and Worker may share one existing Auth account.
    // Worker access is granted only when a Worker row is linked to this exact Auth user.
    if (role === 'owner' && profile.role !== 'owner') {
      await client.auth.signOut();
      throw new Error('यह खाता Owner Panel के लिए अधिकृत नहीं है।');
    }

    if (role === 'customer') {
      if (profile.role !== 'customer') {
        await client.auth.signOut();
        throw new Error('यह खाता Customer Panel के लिए अधिकृत नहीं है।');
      }
      const { data: customer, error: customerError } = await client
        .from('customers').select('id').eq('auth_user_id', user.id).maybeSingle();
      if (customerError) throw customerError;
      if (!customer) {
        await client.auth.signOut();
        throw new Error('Customer profile इस खाते से लिंक नहीं है।');
      }
    }

    if (role === 'worker') {
      const { data: worker, error: workerError } = await client
        .from('workers').select('id').eq('auth_user_id', user.id).maybeSingle();
      if (workerError) throw workerError;
      if (!worker || !['worker', 'customer'].includes(profile.role)) {
        await client.auth.signOut();
        throw new Error('इस Telegram खाते से Worker profile लिंक नहीं है।');
      }
    }

    const identities = user.identities || [];
    const telegramIdentity = identities.find(item =>
      item.provider === PROVIDER || item.provider === 'telegram'
    );
    const telegramSubject = telegramIdentity?.identity_data?.sub;
    if (typeof telegramSubject !== 'string' || !telegramSubject) {
      await client.auth.signOut();
      throw new Error('Telegram का verified subject उपलब्ध नहीं है।');
    }

    const { data: link, error: linkError } = await client
      .from('telegram_login_identities')
      .select('auth_user_id, role, is_active')
      .eq('telegram_user_id', telegramSubject)
      .eq('auth_user_id', user.id)
      .eq('role', role)
      .eq('is_active', true)
      .maybeSingle();
    if (linkError) throw linkError;
    if (!link) {
      await client.auth.signOut();
      throw new Error('यह Telegram खाता अभी इस मौजूदा EarnReferIndia खाते से लिंक नहीं है।');
    }

    return { user, profile, telegramSubject };
  }

  async function signOut() {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    window.location.replace(options.loginPath || window.location.pathname);
  }

  return { client, signIn, getVerifiedUser, signOut };
}
