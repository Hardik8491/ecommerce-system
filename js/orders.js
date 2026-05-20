// ── Orders page ──
function initOrders() {
  var user = requireAuth(false);
  if (!user) return;
  renderNavbar();
  renderOrders(user);
}

function renderOrders(user) {
  var allOrders = load('orders', []);
  // Filter without mutating; create a copy and reverse
  var orders = allOrders.filter(function(o) { return o.uid === user.id; }).slice().reverse();

  var tbody    = document.getElementById('ordersBody');
  var emptyEl  = document.getElementById('ordersEmpty');
  var tableEl  = document.getElementById('ordersTable');
  if (!tbody) return;

  if (orders.length === 0) {
    if (emptyEl)  emptyEl.style.display  = 'block';
    if (tableEl) tableEl.style.display   = 'none';
    lucide.createIcons();
    return;
  }

  if (emptyEl)  emptyEl.style.display  = 'none';
  if (tableEl) tableEl.style.display   = 'block';

  tbody.innerHTML = orders.map(function(o) {
    var canCancel = o.status === 'Confirmed';
    return '<tr>' +
      '<td><code style="font-size:.8rem;background:var(--gray-100);padding:2px 6px;border-radius:4px">' + o.id + '</code></td>' +
      '<td>' + formatDate(o.date) + '</td>' +
      '<td style="font-size:.8rem">' +
        o.items.map(function(i) { return i.name + ' &#215;' + i.qty; }).join('<br>') +
      '</td>' +
      '<td><strong>' + formatPrice(o.total) + '</strong></td>' +
      '<td>' + (o.method || '—') + '</td>' +
      '<td>' +
        '<span class="status ' + statusClass(o.status) + '">' +
          '<i data-lucide="' + statusIcon(o.status) + '" style="width:12px;height:12px"></i> ' + o.status +
        '</span>' +
      '</td>' +
      '<td>' +
        (canCancel
          ? '<button class="btn btn-danger btn-sm" data-oid="' + o.id + '" onclick="goCancel(this)">' +
              '<i data-lucide="x" style="width:12px;height:12px"></i> Cancel' +
            '</button>'
          : '<span style="font-size:.8rem;color:var(--gray-400)">' + (o.status === 'Cancelled' ? 'Cancelled' : '&#8212;') + '</span>') +
      '</td>' +
    '</tr>';
  }).join('');

  lucide.createIcons();
}

function goCancel(btn) {
  var oid = btn.getAttribute('data-oid');
  save('cancelId', oid);
  location.href = 'cancel-order.html';
}

// ── Cancel Order page ──
function initCancel() {
  var user = requireAuth(false);
  if (!user) return;
  renderNavbar();

  var oid = load('cancelId', null);
  if (!oid) { location.href = 'orders.html'; return; }

  var orders = load('orders', []);
  var order  = orders.find(function(o) { return o.id === oid; });

  if (!order) {
    showToast('Order not found.', 'error');
    setTimeout(function() { location.href = 'orders.html'; }, 1200);
    return;
  }

  if (order.status !== 'Confirmed') {
    showToast('Only Confirmed orders can be cancelled.', 'warning');
    setTimeout(function() { location.href = 'orders.html'; }, 1200);
    return;
  }

  var detailEl = document.getElementById('cancelDetail');
  if (detailEl) {
    detailEl.innerHTML =
      '<div class="summary-line"><span>Order ID</span><span><code>' + order.id + '</code></span></div>' +
      '<div class="summary-line"><span>Items</span><span>' + order.items.map(function(i) { return i.name + ' ×' + i.qty; }).join(', ') + '</span></div>' +
      '<div class="summary-line"><span>Date</span><span>' + formatDate(order.date) + '</span></div>' +
      '<div class="summary-line"><span>Payment</span><span>' + (order.method || '—') + '</span></div>' +
      '<div class="summary-total"><span>Refund Amount</span><span>' + formatPrice(order.total) + '</span></div>';
  }

  var cancelBtn = document.getElementById('confirmCancelBtn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      order.status = 'Cancelled';
      save('orders', orders);
      remove('cancelId');
      showToast('Order cancelled. Refund within 5–7 working days.', 'success');
      setTimeout(function() { location.href = 'orders.html'; }, 1500);
    });
  }
}
