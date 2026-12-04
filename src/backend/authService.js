import { requireSupabase } from './supabaseClient.js';

export async function getSession() {
  const { data, error } = await requireSupabase().auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function signUp({ email, password, displayName }) {
  const { data, error } = await requireSupabase().auth.signUp({
    email: email.trim(), password,
    options: { data: { display_name: displayName.trim() } }
  });
  if (error) throw error;
  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await requireSupabase().auth.signInWithPassword({
    email: email.trim(), password
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await requireSupabase().auth.signOut();
  if (error) throw error;
}

export async function getMyProfile() {
  const client = requireSupabase();
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!user) return null;
  const { data, error } = await client.from('profiles')
    .select('id, display_name, role, created_at')
    .eq('id', user.id).single();
  if (error) throw error;
  return { user, profile: data };
}

export async function requireAdmin() {
  const result = await getMyProfile();
  if (!result || !['admin', 'owner'].includes(result.profile.role)) {
    throw new Error('Tài khoản không có quyền Admin.');
  }
  return result;
}

export function onAuthStateChange(callback) {
  const { data } = requireSupabase().auth.onAuthStateChange((event, session) => callback(event, session));
  return () => data.subscription.unsubscribe();
}
