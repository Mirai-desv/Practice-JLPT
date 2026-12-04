import { requireSupabase } from './supabaseClient.js';

export async function saveProgress(progressKey, progressData, schemaVersion = 1) {
  const key = String(progressKey ?? '').trim();
  if (!key || key.length > 200) throw new Error('progressKey không hợp lệ.');
  const client = requireSupabase();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Bạn cần đăng nhập để đồng bộ tiến độ.');
  const { data, error } = await client.from('user_progress').upsert({
    user_id: user.id, progress_key: key,
    progress_data: progressData ?? {}, schema_version: schemaVersion
  }, { onConflict: 'user_id,progress_key' }).select().single();
  if (error) throw error;
  return data;
}

export async function loadProgress(progressKey) {
  const { data, error } = await requireSupabase().from('user_progress')
    .select('progress_key, progress_data, schema_version, updated_at')
    .eq('progress_key', progressKey).maybeSingle();
  if (error) throw error;
  return data;
}
