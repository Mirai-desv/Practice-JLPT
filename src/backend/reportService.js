import { requireSupabase } from './supabaseClient.js';

const REPORT_TYPES = new Set(['general', 'question', 'vocabulary', 'other']);
const clean = value => String(value ?? '').trim();

export async function submitReport(input) {
  const client = requireSupabase();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Bạn cần đăng nhập để gửi báo lỗi.');
  const message = clean(input.message);
  if (message.length < 5 || message.length > 5000) throw new Error('Nội dung báo lỗi cần từ 5 đến 5000 ký tự.');
  const reportType = REPORT_TYPES.has(input.report_type) ? input.report_type : 'other';
  const payload = {
    user_id: user.id, report_type: reportType, message,
    page_url: clean(input.page_url).slice(0, 2000) || null,
    location: clean(input.location).slice(0, 500) || null,
    file_name: clean(input.file_name).slice(0, 255) || null,
    grammar_id: clean(input.grammar_id).slice(0, 255) || null,
    grammar_name: clean(input.grammar_name).slice(0, 500) || null,
    question_id: clean(input.question_id).slice(0, 255) || null,
    content_snapshot: input.content_snapshot ?? null
  };
  const { data, error } = await client.from('reports').insert(payload)
    .select('id, report_type, status, created_at').single();
  if (error) throw error;
  return data;
}

export async function listMyReports() {
  const { data, error } = await requireSupabase().from('reports')
    .select('id, report_type, message, status, admin_note, created_at, updated_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function listReportReplies(reportId) {
  const { data, error } = await requireSupabase().from('report_replies')
    .select('id, sender_id, message, created_at').eq('report_id', reportId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}
