// ═══════════════════════════════════════
//  app.js — Bootstrap, Toast, Utilities
// ═══════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  seedDummyData();
  if (document.getElementById('navbar')) renderNavbar();
  injectToastContainer();
});

// ─── Lucide icon helper ────────────────
// Returns an <i data-lucide="..."> tag for use in innerHTML
function li(name, size = 16, extraStyle = '') {
  return `<i data-lucide="${name}" style="width:${size}px;height:${size}px;vertical-align:middle;${extraStyle}"></i>`;
}

// Re-runs Lucide icon parsing after dynamic HTML is injected
function applyIcons() {
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// ─── Toast System ──────────────────────
function injectToastContainer() {
  if (!document.getElementById('toast-container')) {
    const el = document.createElement('div');
    el.id = 'toast-container';
    document.body.appendChild(el);
  }
}

function showToast(message, type = 'info', duration = 3000) {
  injectToastContainer();
  const container = document.getElementById('toast-container');
  const iconMap = { success: 'check-circle', danger: 'x-circle', warning: 'alert-triangle', info: 'info' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i data-lucide="${iconMap[type] || 'info'}" style="width:16px;height:16px;flex-shrink:0"></i> ${message}`;
  container.appendChild(toast);
  if (typeof lucide !== 'undefined') lucide.createIcons({ el: toast });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 320);
  }, duration);
}

// ─── Utilities ─────────────────────────
function formatCurrency(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0 });
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function generateOrderId() {
  return 'ORD-' + Date.now().toString().slice(-8);
}

function getStatusBadgeClass(status) {
  const map = { 'Confirmed': 'status-confirmed', 'In Transit': 'status-in-transit', 'Delivered': 'status-delivered', 'Cancelled': 'status-cancelled' };
  return map[status] || 'status-confirmed';
}

function getStatusIcon(status) {
  const map = { 'Confirmed': 'clock', 'In Transit': 'truck', 'Delivered': 'check-circle', 'Cancelled': 'x-circle' };
  return map[status] || 'circle';
}
