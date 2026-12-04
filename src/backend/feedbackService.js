import { requireSupabase } from './supabaseClient.js';

export async function submitFeedback({ category = 'general', subject = '', message }) {
  const client = requireSupabase();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Bạn cần đăng nhập để gửi phản hồi.');
  const body = String(message ?? '').trim();
  if (body.length < 5 || body.length > 5000) throw new Error('Nội dung cần từ 5 đến 5000 ký tự.');
  const allowed = new Set(['general', 'suggestion', 'support', 'other']);
  const { data, error } = await client.from('feedbacks').insert({
    user_id: user.id,
    category: allowed.has(category) ? category : 'other',
    subject: String(subject).trim().slice(0, 200) || null,
    message: body
  }).select('id, status, created_at').single();
  if (error) throw error;
  return data;
}

export async function listMyFeedback() {
  const { data, error } = await requireSupabase().from('feedbacks')
    .select('id, category, subject, message, status, admin_note, created_at, updated_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
