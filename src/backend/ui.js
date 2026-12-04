export const $ = selector => document.querySelector(selector);
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
export function setMessage(element, message, type = 'info') {
  element.textContent = message;
  element.className = `notice ${type}`;
  element.hidden = !message;
}
export function formatDate(value) {
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}
export function statusLabel(status) {
  return ({ new: 'Mới', reviewing: 'Đang xem xét', in_progress: 'Đang xử lý', fixed: 'Đã sửa',
    resolved: 'Đã giải quyết', rejected: 'Từ chối', closed: 'Đã đóng' })[status] || status;
}
