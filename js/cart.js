// ═══════════════════════════════════════
//  cart.js — Cart management
// ═══════════════════════════════════════

function addToCart(productId) {
  const products = getData('products', []);
  const product  = products.find(p => p.id === productId);
  if (!product) return;

  const cart     = getData('cart', []);
  const existing = cart.find(i => i.id === productId);

  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
    existing.subtotal = existing.price * existing.qty;
  } else {
    cart.push({ ...product, qty: 1, subtotal: product.price });
  }
  setData('cart', cart);
  showToast(`${product.name} added to cart!`, 'success');
}

function removeFromCart(productId) {
  let cart = getData('cart', []);
  cart = cart.filter(i => i.id !== productId);
  setData('cart', cart);
  renderCart();
  updateCartBadge();
}

function updateQty(productId, delta) {
  const cart = getData('cart', []);
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty = Math.max(1, (item.qty || 1) + delta);
  item.subtotal = item.price * item.qty;
  setData('cart', cart);
  renderCart();
}

function calculateCartTotal() {
  return getData('cart', []).reduce((sum, item) => sum + (item.price * (item.qty || 1)), 0);
}

function initCartPage() {
  const user = checkAuth();
  if (!user) return;
  renderCart();
}

function renderCart() {
  const cart      = getData('cart', []);
  const listEl    = document.getElementById('cart-list');
  const emptyEl   = document.getElementById('cart-empty');
  const summaryEl = document.getElementById('cart-summary');
  if (!listEl) return;

  if (cart.length === 0) {
    listEl.innerHTML = '';
    if (emptyEl)   emptyEl.style.display   = 'block';
    if (summaryEl) summaryEl.style.display = 'none';
    applyIcons(); return;
  }

  if (emptyEl)   emptyEl.style.display   = 'none';
  if (summaryEl) summaryEl.style.display = 'flex';

  const subtotal = calculateCartTotal();
  const shipping = subtotal > 499 ? 0 : 49;
  const tax      = Math.round(subtotal * 0.05);
  const total    = subtotal + shipping + tax;

  listEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">
        <i data-lucide="${item.icon || 'package'}" style="width:32px;height:32px;color:var(--primary);opacity:.6"></i>
      </div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatCurrency(item.price)} × ${item.qty} = <strong>${formatCurrency(item.price * item.qty)}</strong></div>
        <span class="badge badge-primary" style="margin-top:4px">${item.category}</span>
      </div>
      <div class="qty-control">
        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, +1)">+</button>
      </div>
      <button class="btn btn-danger btn-sm btn-icon" onclick="removeFromCart(${item.id})" title="Remove">
        <i data-lucide="trash-2" style="width:14px;height:14px"></i>
      </button>
    </div>
  `).join('');

  const summaryItems = document.getElementById('summary-items');
  if (summaryItems) summaryItems.innerHTML = `
    <div class="summary-row"><span>Subtotal (${cart.length} items)</span><span>${formatCurrency(subtotal)}</span></div>
    <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span class="badge badge-success">FREE</span>' : formatCurrency(shipping)}</span></div>
    <div class="summary-row"><span>GST (5%)</span><span>${formatCurrency(tax)}</span></div>
    <div class="summary-total"><span>Total</span><span>${formatCurrency(total)}</span></div>
  `;

  setData('cartTotal', total);
  applyIcons();
}

function clearCart() {
  removeData('cart');
  removeData('cartTotal');
}
