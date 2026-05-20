// ═══════════════════════════════════════
//  products.js — Product grid & filters
// ═══════════════════════════════════════

let allProducts = [];
let activeCategory = 'All';
let searchQuery = '';

function initHomePage() {
  const user = checkAuth();
  if (!user) return;
  allProducts = getData('products', []);
  renderCategories();
  renderProducts();
  initSearch();
}

function renderCategories() {
  const categories = ['All', ...new Set(allProducts.map(p => p.category))];
  const container  = document.getElementById('category-tabs');
  if (!container) return;

  const catIconMap = { 'All': 'grid-2x2', 'Electronics': 'zap', 'Clothing': 'shirt', 'Home & Kitchen': 'home', 'Accessories': 'gem' };

  container.innerHTML = categories.map(cat => `
    <button class="cat-tab ${cat === activeCategory ? 'active' : ''}" onclick="filterByCategory('${cat}')">
      <i data-lucide="${catIconMap[cat] || 'tag'}" style="width:14px;height:14px"></i> ${cat}
    </button>
  `).join('');
  applyIcons();
}

function filterByCategory(category) {
  activeCategory = category;
  renderCategories();
  renderProducts();
}

function initSearch() {
  const input = document.getElementById('search-input');
  if (!input) return;
  input.addEventListener('input', e => { searchQuery = e.target.value.trim().toLowerCase(); renderProducts(); });
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  let filtered = allProducts;
  if (activeCategory !== 'All') filtered = filtered.filter(p => p.category === activeCategory);
  if (searchQuery) filtered = filtered.filter(p =>
    p.name.toLowerCase().includes(searchQuery) ||
    p.description.toLowerCase().includes(searchQuery) ||
    p.category.toLowerCase().includes(searchQuery)
  );

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <i data-lucide="search-x" style="width:56px;height:56px;opacity:.35;margin-bottom:14px"></i>
        <p>No products found for "<strong>${searchQuery || activeCategory}</strong>"</p>
        <button class="btn btn-outline" onclick="filterByCategory('All')">View All Products</button>
      </div>`;
    applyIcons();
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="product-card">
      <span class="product-card-badge">${p.category}</span>
      <div class="product-image">
        <i data-lucide="${p.icon || 'package'}" style="width:64px;height:64px;color:var(--primary);opacity:.55"></i>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.description}</p>
      </div>
      <div class="product-footer">
        <span class="product-price"><span class="currency">₹</span>${p.price.toLocaleString('en-IN')}</span>
        <button class="btn btn-primary btn-sm" onclick="quickAddToCart(${p.id})">
          <i data-lucide="shopping-cart" style="width:14px;height:14px"></i> Add
        </button>
      </div>
    </div>
  `).join('');
  applyIcons();
}

function quickAddToCart(productId) {
  addToCart(productId);
  updateCartBadge();
}
