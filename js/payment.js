var payMethod = 'card';

function initPayment() {
  var user = requireAuth(false);
  if (!user) return;
  var cart = load('cart', []);
  if (cart.length === 0) { location.href = 'cart.html'; return; }
  // Ensure cartTotal is up-to-date
  if (!load('cartTotal', null)) {
    var sub = cart.reduce(function(s, i) { return s + i.price * i.qty; }, 0);
    var ship = sub >= 500 ? 0 : 49;
    var tax  = Math.round(sub * 0.05);
    save('cartTotal', sub + ship + tax);
  }
  renderNavbar();
  renderPaySummary();
  setMethod('card');
}

function renderPaySummary() {
  var cart  = load('cart', []);
  var total = load('cartTotal', 0);
  var el    = document.getElementById('paySummary');
  if (!el) return;
  el.innerHTML =
    cart.map(function(i) {
      return '<div class="summary-line">' +
        '<span>' + i.name + ' &times;' + i.qty + '</span>' +
        '<span>' + formatPrice(i.price * i.qty) + '</span>' +
      '</div>';
    }).join('') +
    '<div class="summary-total"><span>Total Payable</span><span>' + formatPrice(total) + '</span></div>';
}

function setMethod(m) {
  payMethod = m;
  ['card','upi','bank'].forEach(function(t) {
    var tab  = document.getElementById('tab-' + t);
    var form = document.getElementById('form-' + t);
    if (tab)  tab.classList.toggle('active', t === m);
    if (form) form.style.display = t === m ? 'block' : 'none';
  });
}

function submitPayment(e) {
  e.preventDefault();
  var ok = true;

  if (payMethod === 'card') {
    var num    = (document.getElementById('cardNum').value  || '').replace(/\s/g, '');
    var holder = (document.getElementById('cardName').value || '').trim();
    var expiry = (document.getElementById('cardExp').value  || '').trim();
    var cvv    = (document.getElementById('cardCvv').value  || '').trim();

    if (!holder)       { showErr('cardName', 'Card holder name is required'); ok = false; } else clearErr('cardName');
    if (!isCard(num))  { showErr('cardNum',  'Enter a valid 16-digit card number'); ok = false; } else clearErr('cardNum');
    if (!expiry)       { showErr('cardExp',  'Expiry date is required'); ok = false; } else clearErr('cardExp');
    if (!isCVV(cvv))   { showErr('cardCvv',  'Enter a valid 3-digit CVV'); ok = false; } else clearErr('cardCvv');
  }

  if (payMethod === 'upi') {
    var upiId = (document.getElementById('upiId').value || '').trim();
    if (!isUPI(upiId)) { showErr('upiId', 'Enter valid UPI ID (e.g. name@upi)'); ok = false; } else clearErr('upiId');
  }

  if (payMethod === 'bank') {
    var bank = document.getElementById('bankSel').value;
    if (!bank) { showErr('bankSel', 'Please select a bank'); ok = false; } else clearErr('bankSel');
  }

  if (!ok) return;
  placeOrder();
}

function placeOrder() {
  var user  = getUser();
  var cart  = load('cart', []);
  var total = load('cartTotal', 0);
  var methods = { card:'Credit Card', upi:'UPI', bank:'Net Banking' };

  var order = {
    id:     makeOrderId(),
    uid:    user.id,
    user:   user.name,
    items:  cart.map(function(i) { return { id:i.id, name:i.name, price:i.price, qty:i.qty, icon:i.icon || 'package' }; }),
    total:  total,
    status: 'Confirmed',
    date:   new Date().toISOString().slice(0,10),
    method: methods[payMethod] || 'Online',
  };

  var orders = load('orders', []);
  orders.push(order);
  save('orders', orders);
  save('cart', []);
  remove('cartTotal');

  showToast('Payment successful! Order placed.', 'success');
  setTimeout(function() { location.href = 'orders.html'; }, 1200);
}

function fmtCard(inp) {
  var v = inp.value.replace(/\D/g,'').slice(0,16);
  inp.value = v.replace(/(.{4})/g,'$1 ').trim();
  var previewEl = document.getElementById('previewNum');
  if (previewEl) previewEl.textContent = inp.value || '•••• •••• •••• ••••';
}
