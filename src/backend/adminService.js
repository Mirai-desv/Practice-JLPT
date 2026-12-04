import { requireSupabase } from './supabaseClient.js';
import { requireAdmin } from './authService.js';

export async function listAdminReports(status = 'all') {
  await requireAdmin();
  let query = requireSupabase().from('reports')
    .select('id, user_id, report_type, message, status, admin_note, page_url, location, file_name, grammar_id, grammar_name, question_id, content_snapshot, created_at, updated_at')
    .order('created_at', { ascending: false }).limit(200);
  if (status !== 'all') query = query.eq('status', status);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function listAdminFeedback(status = 'all') {
  await requireAdmin();
  let query = requireSupabase().from('feedbacks')
    .select('id, user_id, category, subject, message, status, admin_note, created_at, updated_at')
    .order('created_at', { ascending: false }).limit(200);
  if (status !== 'all') query = query.eq('status', status);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function updateReport(reportId, { status, admin_note = null }) {
  await requireAdmin();
  const allowed = new Set(['new', 'reviewing', 'in_progress', 'fixed', 'rejected', 'closed']);
  if (!allowed.has(status)) throw new Error('Trạng thái report không hợp lệ.');
  const { data, error } = await requireSupabase().from('reports')
    .update({ status, admin_note }).eq('id', reportId)
    .select('id, user_id, status, admin_note').single();
  if (error) throw error;
  return data;
}

export async function updateFeedback(feedbackId, { status, admin_note = null }) {
  await requireAdmin();
  const allowed = new Set(['new', 'reviewing', 'in_progress', 'resolved', 'rejected', 'closed']);
  if (!allowed.has(status)) throw new Error('Trạng thái feedback không hợp lệ.');
  const { data, error } = await requireSupabase().from('feedbacks')
    .update({ status, admin_note }).eq('id', feedbackId)
    .select('id, user_id, status, admin_note').single();
  if (error) throw error;
  return data;
}

export async function replyToReport(reportId, message) {
  const client = requireSupabase();
  const { user } = await requireAdmin();
  const body = String(message ?? '').trim();
  if (!body || body.length > 5000) throw new Error('Nội dung trả lời không hợp lệ.');
  const { data: report, error: reportError } = await client.from('reports')
    .select('id, user_id').eq('id', reportId).single();
  if (reportError) throw reportError;
  const { data: reply, error } = await client.from('report_replies')
    .insert({ report_id: reportId, sender_id: user.id, message: body })
    .select('id, report_id, message, created_at').single();
  if (error) throw error;
  const { error: notificationError } = await client.from('notifications').insert({
    user_id: report.user_id, report_id: report.id,
    title: 'Phản hồi mới cho báo lỗi của bạn', body: body.slice(0, 1000)
  });
  if (notificationError) throw notificationError;
  return reply;
}
