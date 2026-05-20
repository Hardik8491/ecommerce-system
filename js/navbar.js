// ═══════════════════════════════════════
//  navbar.js — Dynamic navbar renderer
// ═══════════════════════════════════════

function renderNavbar() {
  const user = getLoggedUser();
  const navEl = document.getElementById('navbar');
  if (!navEl) return;

  const cartCount  = getData('cart', []).length;
  const currentPage = window.location.pathname.split('/').pop();
  const isAdmin = user && user.role === 'admin';

  const customerLinks = `
    <a href="home.html"    class="${currentPage === 'home.html'    ? 'active' : ''}"><i data-lucide="home"           style="width:16px;height:16px"></i> Home</a>
    <a href="cart.html"    class="cart-link ${currentPage === 'cart.html' ? 'active' : ''}">
      <i data-lucide="shopping-cart" style="width:16px;height:16px"></i> Cart
      ${cartCount > 0 ? `<span class="cart-badge">${cartCount}</span>` : ''}
    </a>
    <a href="orders.html"  class="${currentPage === 'orders.html'  ? 'active' : ''}"><i data-lucide="package"         style="width:16px;height:16px"></i> Orders</a>
    <a href="profile.html" class="${currentPage === 'profile.html' ? 'active' : ''}"><i data-lucide="user"            style="width:16px;height:16px"></i> Profile</a>
    <a href="feedback.html"class="${currentPage === 'feedback.html'? 'active' : ''}"><i data-lucide="star"            style="width:16px;height:16px"></i> Feedback</a>
  `;

  const adminLinks = `
    <a href="admin.html"         class="${currentPage === 'admin.html' ? 'active' : ''}"><i data-lucide="layout-dashboard" style="width:16px;height:16px"></i> Dashboard</a>
    <a href="admin.html#users"   class=""><i data-lucide="users"            style="width:16px;height:16px"></i> Users</a>
    <a href="admin.html#orders"  class=""><i data-lucide="package"          style="width:16px;height:16px"></i> Orders</a>
    <a href="admin.html#feedbacks"class=""><i data-lucide="star"            style="width:16px;height:16px"></i> Feedbacks</a>
  `;

  navEl.innerHTML = `
    <div class="container">
      <a href="${isAdmin ? 'admin.html' : 'home.html'}" class="nav-brand">
        <div class="brand-icon"><i data-lucide="shopping-bag" style="width:20px;height:20px;color:white"></i></div>
        ShopEasy
      </a>
      <button class="nav-toggle" id="navToggle" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
      <nav class="nav-links" id="navLinks">
        ${user ? (isAdmin ? adminLinks : customerLinks) : ''}
        ${user
          ? `<button class="nav-logout" onclick="logout()"><i data-lucide="log-out" style="width:15px;height:15px"></i> Logout</button>`
          : `<a href="login.html"><i data-lucide="log-in" style="width:15px;height:15px"></i> Login</a>`
        }
      </nav>
    </div>
  `;

  if (typeof lucide !== 'undefined') lucide.createIcons({ el: navEl });

  document.getElementById('navToggle')?.addEventListener('click', () => {
    document.getElementById('navToggle').classList.toggle('open');
    document.getElementById('navLinks').classList.toggle('open');
  });
}

function updateCartBadge() {
  const badge = document.querySelector('.cart-badge');
  const count = getData('cart', []).length;
  if (badge) badge.textContent = count;
}
