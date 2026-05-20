function initAdmin() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();
  loadStats();
  loadAdminOrders();
  loadAdminUsers();
  loadAdminFeedbacks();

  // Sidebar panel switching
  document.querySelectorAll('.sidebar-item[data-panel]').forEach(function(el) {
    el.addEventListener('click', function() {
      switchPanel(el.getAttribute('data-panel'));
    });
  });
}

function switchPanel(name) {
  document.querySelectorAll('.panel').forEach(function(p) { p.classList.remove('active'); });
  document.querySelectorAll('.sidebar-item').forEach(function(s) { s.classList.remove('active'); });
  var panel = document.getElementById('panel-' + name);
  var item  = document.querySelector('.sidebar-item[data-panel="' + name + '"]');
  if (panel) panel.classList.add('active');
  if (item)  item.classList.add('active');
}

function setText(id, val) {
  var el = document.getElementById(id);
  if (el) el.textContent = val;
}

function loadStats() {
  var orders    = load('orders', []);
  var users     = load('users', []).filter(function(u) { return u.role !== 'admin'; });
  var feedbacks = load('feedbacks', []);
  var revenue   = orders
    .filter(function(o) { return o.status !== 'Cancelled'; })
    .reduce(function(sum, o) { return sum + o.total; }, 0);

  setText('statUsers',    users.length);
  setText('statOrders',   orders.length);
  setText('statRevenue',  formatPrice(revenue));
  setText('statFeedback', feedbacks.length);

  // Recent orders on dashboard
  var recentTbody = document.getElementById('recentOrdersBody');
  if (recentTbody) {
    var recent = orders.slice().reverse().slice(0, 5);
    recentTbody.innerHTML = recent.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:var(--gray-400);padding:20px">No orders yet.</td></tr>'
      : recent.map(function(o) {
          return '<tr>' +
            '<td><code style="font-size:.78rem;background:var(--gray-100);padding:2px 6px;border-radius:4px">' + o.id + '</code></td>' +
            '<td>' + (o.user || '—') + '</td>' +
            '<td>' + formatPrice(o.total) + '</td>' +
            '<td><span class="status ' + statusClass(o.status) + '">' +
              '<i data-lucide="' + statusIcon(o.status) + '" style="width:11px;height:11px"></i> ' + o.status +
            '</span></td>' +
            '<td>' + formatDate(o.date) + '</td>' +
          '</tr>';
        }).join('');
    lucide.createIcons();
  }
}

function loadAdminOrders() {
  var orders = load('orders', []).slice().reverse();
  var tbody  = document.getElementById('adminOrdersBody');
  if (!tbody) return;

  tbody.innerHTML = orders.length === 0
    ? '<tr><td colspan="7" style="text-align:center;color:var(--gray-400);padding:30px">No orders yet.</td></tr>'
    : orders.map(function(o) {
        return '<tr>' +
          '<td><code style="font-size:.78rem;background:var(--gray-100);padding:2px 6px;border-radius:4px">' + o.id + '</code></td>' +
          '<td>' + (o.user || '—') + '</td>' +
          '<td style="font-size:.8rem;max-width:200px">' + o.items.map(function(i) { return i.name + ' &times;' + i.qty; }).join(', ') + '</td>' +
          '<td><strong>' + formatPrice(o.total) + '</strong></td>' +
          '<td>' + formatDate(o.date) + '</td>' +
          '<td><span class="status ' + statusClass(o.status) + '">' +
            '<i data-lucide="' + statusIcon(o.status) + '" style="width:11px;height:11px"></i> ' + o.status +
          '</span></td>' +
          '<td>' +
            '<select class="form-control" style="padding:5px 8px;font-size:.8rem;width:130px" ' +
                    'data-oid="' + o.id + '" onchange="updateStatus(this)">' +
              ['Confirmed','In Transit','Delivered','Cancelled'].map(function(s) {
                return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + s + '</option>';
              }).join('') +
            '</select>' +
          '</td>' +
        '</tr>';
      }).join('');
  lucide.createIcons();
}

function updateStatus(selectEl) {
  var oid       = selectEl.getAttribute('data-oid');
  var newStatus = selectEl.value;
  var orders    = load('orders', []);
  var order     = orders.find(function(o) { return o.id === oid; });
  if (order) {
    order.status = newStatus;
    save('orders', orders);
    loadStats();
    showToast('Order ' + oid + ' updated to "' + newStatus + '"', 'success');
    // Refresh status cell
    var row  = selectEl.closest('tr');
    var cell = row ? row.querySelector('td:nth-child(6)') : null;
    if (cell) {
      cell.innerHTML = '<span class="status ' + statusClass(newStatus) + '">' +
        '<i data-lucide="' + statusIcon(newStatus) + '" style="width:11px;height:11px"></i> ' + newStatus +
        '</span>';
      lucide.createIcons();
    }
  }
}

function loadAdminUsers() {
  var users  = load('users', []);
  var orders = load('orders', []);
  var tbody  = document.getElementById('adminUsersBody');
  if (!tbody) return;

  tbody.innerHTML = users.length === 0
    ? '<tr><td colspan="7" style="text-align:center;color:var(--gray-400);padding:20px">No users found.</td></tr>'
    : users.map(function(u) {
        var cnt = orders.filter(function(o) { return o.uid === u.id; }).length;
        return '<tr>' +
          '<td>' + u.name + '</td>' +
          '<td>' + u.email + '</td>' +
          '<td>' + (u.phone || '—') + '</td>' +
          '<td>' + (u.city || '—') + '</td>' +
          '<td><span class="badge badge-' + (u.role === 'admin' ? 'red' : 'navy') + '">' + u.role + '</span></td>' +
          '<td style="text-align:center">' + cnt + '</td>' +
          '<td>' + formatDate(u.joined) + '</td>' +
        '</tr>';
      }).join('');
}

function loadAdminFeedbacks() {
  var feedbacks = load('feedbacks', []);
  var container = document.getElementById('adminFeedbacks');
  if (!container) return;

  container.innerHTML = feedbacks.length === 0
    ? '<p style="padding:24px;color:var(--gray-400);text-align:center">No feedback submitted yet.</p>'
    : feedbacks.map(function(f) {
        return '<div class="feedback-item">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">' +
            '<div>' +
              '<strong>' + f.user + '</strong>' +
              '<div style="font-size:.8rem;color:var(--gray-400);margin-top:2px">' + f.product + ' &bull; Order: ' + f.orderId + '</div>' +
            '</div>' +
            '<div style="text-align:right">' +
              '<div class="stars">' + repeat('&#9733;', f.rating) + repeat('&#9734;', 5 - f.rating) + '</div>' +
              '<div style="font-size:.75rem;color:var(--gray-400);margin-top:2px">' + formatDate(f.date) + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:.875rem;color:var(--gray-600);border-left:3px solid var(--gray-200);padding-left:12px;font-style:italic">' +
            '"' + f.comment + '"' +
          '</div>' +
        '</div>';
      }).join('');
}

// ── Helper: repeat string n times (IE-safe replacement for .repeat()) ──
function repeat(str, n) {
  var out = '';
  for (var i = 0; i < n; i++) out += str;
  return out;
}
