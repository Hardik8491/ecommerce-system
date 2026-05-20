// ── Products & Cart ──
var activeCategory = 'All';
var searchTerm = '';

function initShop() {
  var user = requireAuth(false);
  if (!user) return;
  renderNavbar();
  renderCategories();
  renderProducts();

  var searchEl = document.getElementById('searchInput');
  if (searchEl) {
    searchEl.addEventListener('input', function() {
      searchTerm = this.value.toLowerCase().trim();
      renderProducts();
    });
  }
}

function renderCategories() {
  var products = load('products', []);
  var catSet = {};
  products.forEach(function(p) { catSet[p.cat] = true; });
  var cats = ['All'].concat(Object.keys(catSet));

  var iconMap = { 'All':'grid-2x2', 'Electronics':'zap', 'Clothing':'shirt', 'Home & Kitchen':'home', 'Accessories':'gem' };

  var html = cats.map(function(c) {
    // Use data-cat attribute to avoid & encoding issues in onclick
    return '<button class="cat-tab ' + (c === activeCategory ? 'active' : '') + '" data-cat="' + c + '">' +
      '<i data-lucide="' + (iconMap[c] || 'tag') + '" style="width:13px;height:13px"></i> ' + c +
      '</button>';
  }).join('');

  var tabsEl = document.getElementById('catTabs');
  tabsEl.innerHTML = html;
  lucide.createIcons();

  // Event delegation — avoids & issues in onclick strings
  tabsEl.addEventListener('click', function(e) {
    var btn = e.target.closest('.cat-tab');
    if (btn) filterCat(btn.getAttribute('data-cat'));
  });
}

function filterCat(cat) {
  activeCategory = cat;
  renderCategories();
  renderProducts();
}

function renderProducts() {
  var products = load('products', []);
  var filtered = products.filter(function(p) {
    var matchCat    = activeCategory === 'All' || p.cat === activeCategory;
    var matchSearch = !searchTerm ||
      p.name.toLowerCase().indexOf(searchTerm) !== -1 ||
      p.cat.toLowerCase().indexOf(searchTerm) !== -1 ||
      p.desc.toLowerCase().indexOf(searchTerm) !== -1;
    return matchCat && matchSearch;
  });

  var grid = document.getElementById('productGrid');
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML =
      '<div class="empty" style="grid-column:1/-1">' +
        '<i data-lucide="search-x" style="width:52px;height:52px;opacity:.3"></i>' +
        '<p>No products found for "<strong>' + searchTerm + '</strong>"</p>' +
        '<button class="btn btn-outline btn-sm" onclick="filterCat(\'All\')">Show All</button>' +
      '</div>';
    lucide.createIcons();
    return;
  }

  grid.innerHTML = filtered.map(function(p) {
    return '<div class="product-card">' +
      '<div class="product-img"><i data-lucide="' + p.icon + '" style="width:56px;height:56px"></i></div>' +
      '<div class="product-body">' +
        '<div class="product-cat">' + p.cat + '</div>' +
        '<div class="product-name">' + p.name + '</div>' +
        '<div class="product-desc">' + p.desc + '</div>' +
        '<div class="product-footer">' +
          '<span class="product-price">' + formatPrice(p.price) + '</span>' +
          '<button class="btn btn-primary btn-sm" onclick="addToCart(' + p.id + ')">' +
            '<i data-lucide="shopping-cart" style="width:13px;height:13px"></i> Add' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
  lucide.createIcons();
}

// ── Cart ──
function addToCart(pid) {
  var products = load('products', []);
  var product  = products.find(function(p) { return p.id === pid; });
  if (!product) return;

  var cart     = load('cart', []);
  var existing = cart.find(function(i) { return i.id === pid; });

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id:product.id, name:product.name, price:product.price, icon:product.icon, qty:1 });
  }
  save('cart', cart);
  showToast(product.name + ' added to cart!', 'success');
  renderNavbar();
}

function initCart() {
  var user = requireAuth(false);
  if (!user) return;
  renderNavbar();
  renderCart();
}

function renderCart() {
  var cart     = load('cart', []);
  var listEl   = document.getElementById('cartList');
  var emptyEl  = document.getElementById('cartEmpty');
  var layoutEl = document.getElementById('cartLayout');
  if (!listEl) return;

  if (cart.length === 0) {
    emptyEl.style.display  = 'block';
    layoutEl.style.display = 'none';
    lucide.createIcons(); // ensure empty state icons render
    return;
  }

  emptyEl.style.display  = 'none';
  layoutEl.style.display = 'grid';

  var subtotal = cart.reduce(function(sum, i) { return sum + i.price * i.qty; }, 0);
  var shipping = subtotal >= 500 ? 0 : 49;
  var tax      = Math.round(subtotal * 0.05);
  var total    = subtotal + shipping + tax;
  save('cartTotal', total);

  listEl.innerHTML = cart.map(function(item) {
    return '<div class="cart-item">' +
      '<div class="cart-thumb"><i data-lucide="' + (item.icon || 'package') + '" style="width:28px;height:28px"></i></div>' +
      '<div class="cart-details">' +
        '<div class="cart-name">' + item.name + '</div>' +
        '<div class="cart-price">' + formatPrice(item.price) + ' each</div>' +
      '</div>' +
      '<div class="qty-ctrl">' +
        '<button class="qty-btn" onclick="changeQty(' + item.id + ',-1)">&#8722;</button>' +
        '<span class="qty-num">' + item.qty + '</span>' +
        '<button class="qty-btn" onclick="changeQty(' + item.id + ',1)">+</button>' +
      '</div>' +
      '<strong style="min-width:80px;text-align:right;color:var(--navy)">' + formatPrice(item.price * item.qty) + '</strong>' +
      '<button class="btn btn-ghost btn-sm" onclick="removeItem(' + item.id + ')" title="Remove">' +
        '<i data-lucide="trash-2" style="width:14px;height:14px;color:var(--red)"></i>' +
      '</button>' +
    '</div>';
  }).join('');

  var summaryEl = document.getElementById('cartSummary');
  if (summaryEl) {
    summaryEl.innerHTML =
      '<div class="summary-line"><span>Subtotal</span><span>' + formatPrice(subtotal) + '</span></div>' +
      '<div class="summary-line"><span>Shipping</span><span>' + (shipping === 0 ? '<span class="badge badge-green">FREE</span>' : formatPrice(shipping)) + '</span></div>' +
      '<div class="summary-line"><span>GST (5%)</span><span>' + formatPrice(tax) + '</span></div>' +
      '<div class="summary-total"><span>Total</span><span>' + formatPrice(total) + '</span></div>';
  }
  lucide.createIcons();
}

function changeQty(pid, delta) {
  var cart = load('cart', []);
  var item = cart.find(function(i) { return i.id === pid; });
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  save('cart', cart);
  renderCart();
}

function removeItem(pid) {
  var cart = load('cart', []).filter(function(i) { return i.id !== pid; });
  save('cart', cart);
  renderCart();
  renderNavbar();
}

function clearCart() {
  if (!confirm('Remove all items from cart?')) return;
  save('cart', []);
  remove('cartTotal');
  renderCart();
  renderNavbar();
}
