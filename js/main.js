// ── Utilities ── (save/load/remove are in data.js)
function formatPrice(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

function makeOrderId() {
  return 'ORD-' + Date.now().toString().slice(-6);
}

function getUser() {
  return load('currentUser', null);
}

// ── Toast ──
function showToast(msg, type) {
  var wrap = document.getElementById('toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toast-wrap'; document.body.appendChild(wrap); }
  var t = document.createElement('div');
  t.className = 'toast ' + (type || '');
  var icon = { success:'check-circle', error:'x-circle', warning:'alert-triangle' }[type] || 'info';
  t.innerHTML = '<i data-lucide="' + icon + '" style="width:15px;height:15px;flex-shrink:0"></i> ' + msg;
  wrap.appendChild(t);
  lucide.createIcons();
  setTimeout(function() {
    t.style.opacity = '0'; t.style.transition = '0.3s';
    setTimeout(function() { t.remove(); }, 300);
  }, 3000);
}

// ── Navbar ──
function renderNavbar() {
  var nav = document.getElementById('navbar');
  if (!nav) return;
  var user    = getUser();
  var page    = location.pathname.split('/').pop();
  var cartLen = load('cart', []).length;

  var customerLinks = [
    { href:'home.html',    icon:'home',          label:'Home' },
    { href:'cart.html',    icon:'shopping-cart',  label:'Cart', badge: cartLen },
    { href:'orders.html',  icon:'package',        label:'Orders' },
    { href:'profile.html', icon:'user',           label:'Profile' },
    { href:'feedback.html',icon:'star',           label:'Feedback' },
  ];
  var adminLinks = [
    { href:'admin.html',             icon:'layout-dashboard', label:'Dashboard' },
    { href:'admin-products.html',    icon:'boxes',            label:'Products' },
    { href:'admin-orders.html',      icon:'package',          label:'Orders' },
    { href:'admin-customers.html',   icon:'users',            label:'Customers' },
    { href:'admin-feedback.html',    icon:'star',             label:'Feedback' },
  ];

  var links = user ? (user.role === 'admin' ? adminLinks : customerLinks) : [];

  var linksHTML = links.map(function(l) {
    var isActive = page === l.href;
    return '<a href="' + l.href + '" class="' + (isActive ? 'active' : '') + '">' +
      '<i data-lucide="' + l.icon + '" style="width:16px;height:16px"></i> ' + l.label +
      (l.badge > 0 ? '<span class="cart-count">' + l.badge + '</span>' : '') +
      '</a>';
  }).join('');

  nav.innerHTML =
    '<div class="container">' +
      '<a href="' + (user && user.role === 'admin' ? 'admin.html' : 'home.html') + '" class="nav-brand">' +
        '<i data-lucide="shopping-bag" style="width:20px;height:20px;color:white"></i> ShopEasy' +
      '</a>' +
      '<button class="nav-toggle" id="navToggle"><span></span><span></span><span></span></button>' +
      '<div class="nav-links" id="navLinks">' +
        linksHTML +
        (user
          ? '<button class="nav-btn" onclick="doLogout()"><i data-lucide="log-out" style="width:15px;height:15px"></i> Logout</button>'
          : '<a href="login.html"><i data-lucide="log-in" style="width:15px;height:15px"></i> Login</a>') +
      '</div>' +
    '</div>';

  lucide.createIcons();

  document.getElementById('navToggle').addEventListener('click', function() {
    document.getElementById('navLinks').classList.toggle('open');
  });
}

// ── Auth guard ──
function requireAuth(adminOnly) {
  var user = getUser();
  if (!user) { location.href = 'login.html'; return null; }
  if (adminOnly && user.role !== 'admin') { location.href = 'home.html'; return null; }
  if (!adminOnly && user.role === 'admin') { location.href = 'admin.html'; return null; }
  return user;
}

function doLogout() {
  remove('currentUser');
  remove('cart');
  remove('cartTotal');
  location.href = 'login.html';
}

// ── Validators ──
function isEmail(v)  { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
function isPhone(v)  { return /^\d{10}$/.test(v.trim()); }
function isCard(v)   { return /^\d{16}$/.test(v.replace(/\s/g,'')); }
function isCVV(v)    { return /^\d{3,4}$/.test(v.trim()); }
function isUPI(v)    { return /^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(v.trim()); }

// ── Form error helpers ──
// Uses .closest('.form-group') so errors appear correctly even for inputs inside .input-group
function showErr(id, msg) {
  var el = document.getElementById(id);
  if (!el) return;
  el.classList.add('error');
  var container = (el.closest && el.closest('.form-group')) || el.parentElement;
  var e = container.querySelector('.form-error');
  if (!e) {
    e = document.createElement('div');
    e.className = 'form-error';
    container.appendChild(e);
  }
  e.textContent = msg;
}

function clearErr(id) {
  var el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('error');
  var container = (el.closest && el.closest('.form-group')) || el.parentElement;
  var e = container.querySelector('.form-error');
  if (e) e.textContent = '';
}

// ── Status helpers ──
function statusClass(s) {
  var m = { 'Confirmed':'status-confirmed', 'In Transit':'status-transit', 'Delivered':'status-delivered', 'Cancelled':'status-cancelled' };
  return m[s] || '';
}
function statusIcon(s) {
  var m = { 'Confirmed':'clock', 'In Transit':'truck', 'Delivered':'check-circle', 'Cancelled':'x-circle' };
  return m[s] || 'circle';
}
