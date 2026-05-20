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

function loadAdminOrders(tbodyId) {
  var orders = load('orders', []).slice().reverse();
  var tbody  = document.getElementById(tbodyId || 'adminOrdersBody');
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

function loadAdminUsers(tbodyId) {
  var users  = load('users', []).filter(function(u) { return u.role !== 'admin'; });
  var orders = load('orders', []);
  var tbody  = document.getElementById(tbodyId || 'adminUsersBody');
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

function loadAdminFeedbacks(containerId) {
  var feedbacks = load('feedbacks', []);
  var container = document.getElementById(containerId || 'adminFeedbacks');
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

// ── Admin products helpers ──
function getProducts() {
  return load('products', []);
}

function saveProducts(products) {
  save('products', products);
}

function nextProductId(products) {
  var max = products.reduce(function(m, p) {
    var id = Number(p.id) || 0;
    return id > m ? id : m;
  }, 0);
  return max + 1;
}

function goUpdateProduct(pid) {
  save('adminProductId', pid);
  location.href = 'admin-update-product.html';
}

function goDeleteProduct(pid) {
  save('adminProductId', pid);
  location.href = 'admin-delete-product.html';
}

function renderAdminProducts(tbodyId, filterText) {
  var products = getProducts();
  var tbody = document.getElementById(tbodyId);
  if (!tbody) return;

  var q = (filterText || '').trim().toLowerCase();
  if (q) {
    products = products.filter(function(p) {
      return (p.name || '').toLowerCase().indexOf(q) !== -1 ||
        (p.cat || '').toLowerCase().indexOf(q) !== -1 ||
        (p.desc || '').toLowerCase().indexOf(q) !== -1;
    });
  }

  tbody.innerHTML = products.length === 0
    ? '<tr><td colspan="6" class="admin-empty">No products found.</td></tr>'
    : products.map(function(p) {
        return '<tr>' +
          '<td><code style="font-size:.78rem;background:var(--gray-100);padding:2px 6px;border-radius:4px">' + p.id + '</code></td>' +
          '<td>' +
            '<div style="font-weight:600">' + p.name + '</div>' +
            '<div style="font-size:.8rem;color:var(--gray-400)">' + (p.desc || '—') + '</div>' +
          '</td>' +
          '<td><span class="badge badge-navy">' + (p.cat || '—') + '</span></td>' +
          '<td><strong>' + formatPrice(p.price || 0) + '</strong></td>' +
          '<td><i data-lucide="' + (p.icon || 'package') + '" style="width:16px;height:16px;vertical-align:middle"></i> ' + (p.icon || 'package') + '</td>' +
          '<td>' +
            '<div class="admin-table-actions">' +
              '<button class="btn btn-outline btn-sm" onclick="goUpdateProduct(' + p.id + ')">Edit</button>' +
              '<button class="btn btn-danger btn-sm" onclick="goDeleteProduct(' + p.id + ')">Delete</button>' +
            '</div>' +
          '</td>' +
        '</tr>';
      }).join('');
  lucide.createIcons();
}

function renderDeleteProducts(tbodyId, filterText) {
  var products = getProducts();
  var tbody = document.getElementById(tbodyId);
  if (!tbody) return;

  var q = (filterText || '').trim().toLowerCase();
  if (q) {
    products = products.filter(function(p) {
      return (p.name || '').toLowerCase().indexOf(q) !== -1 ||
        (p.cat || '').toLowerCase().indexOf(q) !== -1 ||
        (p.desc || '').toLowerCase().indexOf(q) !== -1;
    });
  }

  tbody.innerHTML = products.length === 0
    ? '<tr><td colspan="5" class="admin-empty">No products found.</td></tr>'
    : products.map(function(p) {
        return '<tr>' +
          '<td><code style="font-size:.78rem;background:var(--gray-100);padding:2px 6px;border-radius:4px">' + p.id + '</code></td>' +
          '<td>' + p.name + '</td>' +
          '<td>' + (p.cat || '—') + '</td>' +
          '<td><strong>' + formatPrice(p.price || 0) + '</strong></td>' +
          '<td><button class="btn btn-danger btn-sm" onclick="deleteProductById(' + p.id + ')">Delete</button></td>' +
        '</tr>';
      }).join('');
  lucide.createIcons();
}

function deleteProductById(pid) {
  if (!confirm('Delete this product?')) return;
  var products = getProducts().filter(function(p) { return p.id !== pid; });
  saveProducts(products);

  var cart = load('cart', []).filter(function(i) { return i.id !== pid; });
  save('cart', cart);

  showToast('Product removed.', 'success');
  renderDeleteProducts('adminDeleteProductsBody', (document.getElementById('deleteProductSearch') || {}).value);
}

function populateUpdateForm(product) {
  if (!product) return;
  var nameEl = document.getElementById('updateProductName');
  var catEl = document.getElementById('updateProductCategory');
  var priceEl = document.getElementById('updateProductPrice');
  var iconEl = document.getElementById('updateProductIcon');
  var descEl = document.getElementById('updateProductDesc');

  if (nameEl) nameEl.value = product.name || '';
  if (catEl) catEl.value = product.cat || '';
  if (priceEl) priceEl.value = product.price || '';
  if (iconEl) iconEl.value = product.icon || '';
  if (descEl) descEl.value = product.desc || '';
}

// ── Admin init: Add product ──
function initAdminAddProduct() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();

  var form = document.getElementById('addProductForm');
  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var name = document.getElementById('addProductName').value.trim();
    var cat = document.getElementById('addProductCategory').value.trim();
    var price = Number(document.getElementById('addProductPrice').value);
    var icon = document.getElementById('addProductIcon').value.trim() || 'package';
    var desc = document.getElementById('addProductDesc').value.trim();

    var ok = true;
    if (!name) { showErr('addProductName', 'Name is required'); ok = false; } else clearErr('addProductName');
    if (!cat) { showErr('addProductCategory', 'Category is required'); ok = false; } else clearErr('addProductCategory');
    if (!price || price <= 0) { showErr('addProductPrice', 'Enter a valid price'); ok = false; } else clearErr('addProductPrice');
    if (!desc) { showErr('addProductDesc', 'Description is required'); ok = false; } else clearErr('addProductDesc');
    if (!ok) return;

    var products = getProducts();
    var newId = nextProductId(products);
    products.push({ id: newId, name: name, cat: cat, price: price, icon: icon, desc: desc });
    saveProducts(products);
    showToast('Product added successfully.', 'success');
    form.reset();
    document.getElementById('addProductIcon').value = 'package';
  });
}

// ── Admin init: View products ──
function initAdminProductsPage() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();
  renderAdminProducts('adminProductsBody', '');

  var searchEl = document.getElementById('productSearchInput');
  if (searchEl) {
    searchEl.addEventListener('input', function() {
      renderAdminProducts('adminProductsBody', this.value);
    });
  }
}

// ── Admin init: View customers ──
function initAdminCustomersPage() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();
  loadAdminUsers('adminCustomersBody');
}

// ── Admin init: View orders ──
function initAdminOrdersPage() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();
  loadAdminOrders('adminOrdersTableBody');
}

// ── Admin init: Search order ──
function initAdminSearchOrder() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();

  var form = document.getElementById('searchOrderForm');
  var input = document.getElementById('searchOrderInput');
  if (!form || !input) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var oid = normalizeOrderId(input.value);
    if (!oid) {
      showToast('Enter an order ID to search.', 'warning');
      return;
    }
    var order = findOrderById(oid);
    renderSearchOrderResult(order);
  });
}

function normalizeOrderId(v) {
  return (v || '').trim().toUpperCase();
}

function findOrderById(oid) {
  var orders = load('orders', []);
  return orders.find(function(o) { return o.id === oid; }) || null;
}

function updateOrderStatusById(oid, newStatus) {
  var orders = load('orders', []);
  var order = orders.find(function(o) { return o.id === oid; });
  if (!order) return false;
  order.status = newStatus;
  save('orders', orders);
  showToast('Order ' + oid + ' updated to "' + newStatus + '".', 'success');
  return true;
}

function renderSearchOrderResult(order) {
  var container = document.getElementById('searchOrderResult');
  if (!container) return;

  if (!order) {
    container.innerHTML = '<div class="admin-empty">No order found for this ID.</div>';
    return;
  }

  container.innerHTML =
    '<div class="admin-result-head">' +
      '<div>' +
        '<div class="admin-result-title">Order ' + order.id + '</div>' +
        '<div class="admin-result-sub">' + (order.user || '—') + ' • ' + formatDate(order.date) + '</div>' +
      '</div>' +
      '<span class="status ' + statusClass(order.status) + '">' +
        '<i data-lucide="' + statusIcon(order.status) + '" style="width:12px;height:12px"></i> ' + order.status +
      '</span>' +
    '</div>' +
    '<div class="admin-summary-grid">' +
      '<div><div class="admin-k">Items</div><div class="admin-v">' + order.items.map(function(i) { return i.name + ' x' + i.qty; }).join(', ') + '</div></div>' +
      '<div><div class="admin-k">Total</div><div class="admin-v">' + formatPrice(order.total) + '</div></div>' +
      '<div><div class="admin-k">Payment</div><div class="admin-v">' + (order.method || '—') + '</div></div>' +
    '</div>' +
    '<div class="admin-action-row">' +
      '<div style="min-width:200px">' +
        '<label class="admin-k" for="searchOrderStatus">Update Status</label>' +
        '<select id="searchOrderStatus" class="form-control" data-oid="' + order.id + '">' +
          ['Confirmed','In Transit','Delivered','Cancelled'].map(function(s) {
            return '<option value="' + s + '"' + (order.status === s ? ' selected' : '') + '>' + s + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +
      '<button id="searchOrderCancelBtn" class="btn btn-danger"' + (order.status === 'Cancelled' ? ' disabled' : '') + '>' +
        '<i data-lucide="x" style="width:14px;height:14px"></i> Cancel Order' +
      '</button>' +
    '</div>';

  lucide.createIcons();

  var statusSel = document.getElementById('searchOrderStatus');
  var cancelBtn = document.getElementById('searchOrderCancelBtn');
  if (statusSel) {
    statusSel.addEventListener('change', function() {
      var oid = this.getAttribute('data-oid');
      updateOrderStatusById(oid, this.value);
      renderSearchOrderResult(findOrderById(oid));
    });
  }
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      updateOrderStatusById(order.id, 'Cancelled');
      renderSearchOrderResult(findOrderById(order.id));
    });
  }
}

// ── Admin init: Delete product ──
function initAdminDeleteProduct() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();
  renderDeleteProducts('adminDeleteProductsBody', '');

  var searchEl = document.getElementById('deleteProductSearch');
  if (searchEl) {
    searchEl.addEventListener('input', function() {
      renderDeleteProducts('adminDeleteProductsBody', this.value);
    });
  }
}

// ── Admin init: Update product ──
function initAdminUpdateProduct() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();

  var selectEl = document.getElementById('updateProductSelect');
  var formEl = document.getElementById('updateProductForm');
  if (!selectEl || !formEl) return;

  var products = getProducts();
  if (products.length === 0) {
    selectEl.innerHTML = '<option value="">No products available</option>';
    return;
  }

  selectEl.innerHTML = products.map(function(p) {
    return '<option value="' + p.id + '">' + p.name + ' (' + p.cat + ')</option>';
  }).join('');

  var storedId = load('adminProductId', null);
  if (storedId) {
    selectEl.value = String(storedId);
    remove('adminProductId');
  }
  var current = products.find(function(p) { return String(p.id) === String(selectEl.value); });
  populateUpdateForm(current);

  selectEl.addEventListener('change', function() {
    var p = products.find(function(item) { return String(item.id) === String(selectEl.value); });
    populateUpdateForm(p);
  });

  formEl.addEventListener('submit', function(e) {
    e.preventDefault();
    var id = Number(selectEl.value);
    var name = document.getElementById('updateProductName').value.trim();
    var cat = document.getElementById('updateProductCategory').value.trim();
    var price = Number(document.getElementById('updateProductPrice').value);
    var icon = document.getElementById('updateProductIcon').value.trim() || 'package';
    var desc = document.getElementById('updateProductDesc').value.trim();

    var ok = true;
    if (!name) { showErr('updateProductName', 'Name is required'); ok = false; } else clearErr('updateProductName');
    if (!cat) { showErr('updateProductCategory', 'Category is required'); ok = false; } else clearErr('updateProductCategory');
    if (!price || price <= 0) { showErr('updateProductPrice', 'Enter a valid price'); ok = false; } else clearErr('updateProductPrice');
    if (!desc) { showErr('updateProductDesc', 'Description is required'); ok = false; } else clearErr('updateProductDesc');
    if (!ok) return;

    var updated = getProducts().map(function(p) {
      if (p.id === id) {
        p.name = name;
        p.cat = cat;
        p.price = price;
        p.icon = icon;
        p.desc = desc;
      }
      return p;
    });
    saveProducts(updated);
    showToast('Product updated.', 'success');
  });
}

// ── Admin init: Cancel order ──
function initAdminCancelOrder() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();

  var selectEl = document.getElementById('cancelOrderSelect');
  var summaryEl = document.getElementById('cancelOrderSummary');
  var btnEl = document.getElementById('cancelOrderBtn');
  if (!selectEl || !summaryEl || !btnEl) return;

  var orders = load('orders', []).filter(function(o) { return o.status === 'Confirmed'; });
  if (orders.length === 0) {
    selectEl.innerHTML = '<option value="">No confirmed orders</option>';
    summaryEl.innerHTML = '<div class="admin-empty">No confirmed orders available for cancellation.</div>';
    btnEl.disabled = true;
    return;
  }

  selectEl.innerHTML = '<option value="">Select order</option>' +
    orders.map(function(o) { return '<option value="' + o.id + '">' + o.id + ' - ' + (o.user || '—') + '</option>'; }).join('');

  selectEl.addEventListener('change', function() {
    var oid = this.value;
    var order = orders.find(function(o) { return o.id === oid; });
    if (!order) {
      summaryEl.innerHTML = '<div class="admin-empty">Select an order to view details.</div>';
      btnEl.disabled = true;
      return;
    }
    summaryEl.innerHTML =
      '<div class="summary-line"><span>Order ID</span><span><code>' + order.id + '</code></span></div>' +
      '<div class="summary-line"><span>Customer</span><span>' + (order.user || '—') + '</span></div>' +
      '<div class="summary-line"><span>Items</span><span>' + order.items.map(function(i) { return i.name + ' x' + i.qty; }).join(', ') + '</span></div>' +
      '<div class="summary-line"><span>Date</span><span>' + formatDate(order.date) + '</span></div>' +
      '<div class="summary-total"><span>Refund Amount</span><span>' + formatPrice(order.total) + '</span></div>';
    btnEl.disabled = false;
  });

  btnEl.addEventListener('click', function() {
    var oid = selectEl.value;
    if (!oid) return;
    updateOrderStatusById(oid, 'Cancelled');
    location.href = 'admin-orders.html';
  });
}

// ── Admin init: Feedback page ──
function initAdminFeedbackPage() {
  var user = requireAuth(true);
  if (!user) return;
  renderNavbar();
  loadAdminFeedbacks('adminFeedbackList');
}
