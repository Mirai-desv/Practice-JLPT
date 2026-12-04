import { signUp, signIn, signOut, getMyProfile, onAuthStateChange } from './authService.js';
import { submitReport, listMyReports } from './reportService.js';
import { submitFeedback, listMyFeedback } from './feedbackService.js';
import { $, setMessage, formatDate, statusLabel, escapeHTML } from './ui.js';

let signupMode = false;
const authCard = $('#auth-card');
const accountCard = $('#account-card');
const supportCard = $('#support-card');

function setAuthMode() {
  $('#display-name-wrap').hidden = !signupMode;
  $('#auth-submit').textContent = signupMode ? 'Tạo tài khoản' : 'Đăng nhập';
  $('#toggle-signup').textContent = signupMode ? 'Đã có tài khoản? Đăng nhập' : 'Tạo tài khoản';
}

async function refreshAccount() {
  try {
    const result = await getMyProfile();
    const signedIn = Boolean(result);
    authCard.hidden = signedIn;
    accountCard.hidden = !signedIn;
    supportCard.hidden = !signedIn;
    if (!signedIn) return;
    $('#account-name').textContent = result.profile.display_name || 'Tài khoản Practice-JLPT';
    $('#account-email').textContent = result.user.email || '';
    $('#account-role').textContent = `Vai trò: ${result.profile.role}`;
    await refreshHistory();
  } catch (error) {
    setMessage($('#global-notice'), error.message, 'error');
  }
}

async function refreshHistory() {
  const [reports, feedback] = await Promise.all([listMyReports(), listMyFeedback()]);
  const items = [
    ...reports.map(item => ({ ...item, kind: 'Báo lỗi' })),
    ...feedback.map(item => ({ ...item, kind: 'Phản hồi', message: item.subject ? `${item.subject}: ${item.message}` : item.message }))
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  $('#history-list').innerHTML = items.length ? items.map(item => `
    <article class="history-item"><div class="row-between"><strong>${escapeHTML(item.kind)}</strong><span class="pill">${escapeHTML(statusLabel(item.status))}</span></div>
    <p>${escapeHTML(item.message)}</p><small>${formatDate(item.created_at)}</small>
    ${item.admin_note ? `<p class="admin-note"><b>Ghi chú Admin:</b> ${escapeHTML(item.admin_note)}</p>` : ''}</article>`).join('') : '<p class="muted">Bạn chưa gửi nội dung nào.</p>';
}

$('#toggle-signup').addEventListener('click', () => { signupMode = !signupMode; setAuthMode(); });
$('#auth-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const button = $('#auth-submit'); button.disabled = true;
  try {
    if (signupMode) {
      const result = await signUp({ email: form.get('email'), password: form.get('password'), displayName: form.get('displayName') || '' });
      setMessage($('#global-notice'), result.session ? 'Tạo tài khoản thành công.' : 'Đã tạo tài khoản. Hãy kiểm tra email nếu hệ thống yêu cầu xác nhận.', 'success');
    } else {
      await signIn({ email: form.get('email'), password: form.get('password') });
      setMessage($('#global-notice'), 'Đăng nhập thành công.', 'success');
    }
    await refreshAccount();
  } catch (error) { setMessage($('#global-notice'), error.message, 'error'); }
  finally { button.disabled = false; }
});

$('#sign-out').addEventListener('click', async () => {
  try { await signOut(); await refreshAccount(); setMessage($('#global-notice'), 'Đã đăng xuất.', 'success'); }
  catch (error) { setMessage($('#global-notice'), error.message, 'error'); }
});

$('#report-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = new FormData(event.currentTarget);
  try {
    await submitReport({ report_type: form.get('report_type'), location: form.get('location'), message: form.get('message'), page_url: location.href });
    event.currentTarget.reset(); setMessage($('#report-notice'), 'Đã gửi báo lỗi.', 'success'); await refreshHistory();
  } catch (error) { setMessage($('#report-notice'), error.message, 'error'); }
});

$('#feedback-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = new FormData(event.currentTarget);
  try {
    await submitFeedback({ category: form.get('category'), subject: form.get('subject'), message: form.get('message') });
    event.currentTarget.reset(); setMessage($('#feedback-notice'), 'Đã gửi phản hồi.', 'success'); await refreshHistory();
  } catch (error) { setMessage($('#feedback-notice'), error.message, 'error'); }
});
$('#refresh-history').addEventListener('click', () => refreshHistory().catch(error => setMessage($('#global-notice'), error.message, 'error')));

setAuthMode();
refreshAccount();
onAuthStateChange(() => refreshAccount());
