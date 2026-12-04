import { signIn, signOut, getMyProfile, onAuthStateChange } from './authService.js';
import { listAdminReports, listAdminFeedback, updateReport, updateFeedback, replyToReport } from './adminService.js';
import { $, setMessage, formatDate, statusLabel, escapeHTML } from './ui.js';

let activeTab = 'reports';
let cachedItems = [];
const adminLogin = $('#admin-login');
const dashboard = $('#dashboard');

async function loadItems() {
  const status = $('#status-filter').value;
  cachedItems = activeTab === 'reports' ? await listAdminReports(status) : await listAdminFeedback(status);
  renderItems();
}
function renderItems() {
  $('#admin-items').innerHTML = cachedItems.length ? cachedItems.map(item => `
    <article class="admin-item" data-id="${escapeHTML(item.id)}">
      <div class="row-between"><div><b>${activeTab === 'reports' ? 'Báo lỗi' : `Phản hồi · ${escapeHTML(item.category)}`}</b><small>Người dùng: ${escapeHTML(item.user_id.slice(0, 8))}… · ${formatDate(item.created_at)}</small></div><span class="pill">${escapeHTML(statusLabel(item.status))}</span></div>
      ${item.subject ? `<h3>${escapeHTML(item.subject)}</h3>` : ''}<p class="message-body">${escapeHTML(item.message)}</p>
      ${item.grammar_name ? `<p class="muted">Ngữ pháp: ${escapeHTML(item.grammar_name)}${item.grammar_id ? ` (${escapeHTML(item.grammar_id)})` : ''}</p>` : ''}
      ${item.question_id ? `<p class="muted">Question ID: <code>${escapeHTML(item.question_id)}</code></p>` : ''}
      ${item.location ? `<p class="muted">Vị trí: ${escapeHTML(item.location)}</p>` : ''}
      ${item.page_url ? `<p class="muted">URL: ${escapeHTML(item.page_url)}</p>` : ''}
      ${item.content_snapshot ? `<details class="report-snapshot"><summary>Xem nội dung câu hỏi được gửi kèm</summary><pre>${escapeHTML(JSON.stringify(item.content_snapshot, null, 2))}</pre></details>` : ''}
      <label>Trạng thái<select class="item-status">${(activeTab === 'reports' ? ['new','reviewing','in_progress','fixed','rejected','closed'] : ['new','reviewing','in_progress','resolved','rejected','closed']).map(s => `<option value="${s}" ${s === item.status ? 'selected' : ''}>${statusLabel(s)}</option>`).join('')}</select></label>
      <label>Ghi chú Admin<textarea class="item-note" maxlength="5000">${escapeHTML(item.admin_note || '')}</textarea></label>
      ${activeTab === 'reports' ? '<label>Trả lời người dùng<textarea class="item-reply" maxlength="5000" placeholder="Nhập phản hồi…"></textarea></label>' : ''}
      <div class="button-row"><button class="save-item">Lưu cập nhật</button>${activeTab === 'reports' ? '<button class="button-secondary send-reply">Gửi trả lời</button>' : ''}</div>
    </article>`).join('') : '<p class="muted">Không có nội dung phù hợp.</p>';

  $('#admin-items').querySelectorAll('.admin-item').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('.save-item').addEventListener('click', async () => {
      const status = card.querySelector('.item-status').value;
      const admin_note = card.querySelector('.item-note').value.trim() || null;
      try {
        if (activeTab === 'reports') await updateReport(id, { status, admin_note });
        else await updateFeedback(id, { status, admin_note });
        setMessage($('#admin-notice'), 'Đã lưu cập nhật.', 'success'); await loadItems();
      } catch (error) { setMessage($('#admin-notice'), error.message, 'error'); }
    });
    card.querySelector('.send-reply')?.addEventListener('click', async () => {
      try {
        await replyToReport(id, card.querySelector('.item-reply').value);
        setMessage($('#admin-notice'), 'Đã gửi trả lời và tạo thông báo cho người dùng.', 'success');
        card.querySelector('.item-reply').value = '';
      } catch (error) { setMessage($('#admin-notice'), error.message, 'error'); }
    });
  });
}

async function refreshAuth() {
  try {
    const result = await getMyProfile();
    if (!result) { adminLogin.hidden = false; dashboard.hidden = true; return; }
    if (!['admin', 'owner'].includes(result.profile.role)) throw new Error('Tài khoản này không có quyền Admin.');
    adminLogin.hidden = true; dashboard.hidden = false;
    $('#admin-heading').textContent = `Xin chào, ${result.profile.display_name || 'Admin'}`;
    $('#admin-email').textContent = result.user.email || '';
    await loadItems();
  } catch (error) {
    adminLogin.hidden = false; dashboard.hidden = true;
    setMessage($('#admin-notice'), error.message, 'error');
  }
}

$('#login-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = new FormData(event.currentTarget);
  try { await signIn({ email: form.get('email'), password: form.get('password') }); await refreshAuth(); }
  catch (error) { setMessage($('#admin-notice'), error.message, 'error'); }
});
$('#admin-logout').addEventListener('click', async () => { try { await signOut(); await refreshAuth(); } catch (error) { setMessage($('#admin-notice'), error.message, 'error'); } });
$('#status-filter').addEventListener('change', () => loadItems().catch(error => setMessage($('#admin-notice'), error.message, 'error')));
document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
  activeTab = button.dataset.tab;
  document.querySelectorAll('[data-tab]').forEach(tab => tab.classList.toggle('active', tab === button));
  $('#status-filter').value = 'all';
  loadItems().catch(error => setMessage($('#admin-notice'), error.message, 'error'));
}));
onAuthStateChange(() => refreshAuth());
refreshAuth();
