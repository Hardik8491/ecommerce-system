function initFeedback() {
  var user = requireAuth(false);
  if (!user) return;
  renderNavbar();
  loadDeliveredOrders(user);
}

function loadDeliveredOrders(user) {
  var orders    = load('orders', []);
  var feedbacks = load('feedbacks', []);
  var delivered = orders.filter(function(o) {
    return o.uid === user.id && o.status === 'Delivered';
  });

  var emptyEl = document.getElementById('fbEmpty');
  var formEl  = document.getElementById('fbForm');
  var selEl   = document.getElementById('fbOrderSel');

  if (delivered.length === 0) {
    if (emptyEl) emptyEl.style.display = 'block';
    if (formEl)  formEl.style.display  = 'none';
    lucide.createIcons();
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (formEl)  formEl.style.display  = 'block';

  if (selEl) {
    selEl.innerHTML = '<option value="">— Select a delivered order —</option>' +
      delivered.map(function(o) {
        var alreadyReviewed = feedbacks.some(function(f) { return f.orderId === o.id; });
        var label = o.id + ' — ' + o.items.map(function(i) { return i.name; }).join(', ');
        if (alreadyReviewed) label += ' (Already reviewed)';
        return '<option value="' + o.id + '"' + (alreadyReviewed ? ' disabled' : '') + '>' + label + '</option>';
      }).join('');
  }
}

function submitFeedback(e) {
  e.preventDefault();
  var user = getUser();
  if (!user) return;

  var orderId  = (document.getElementById('fbOrderSel')  || {}).value;
  var comment  = ((document.getElementById('fbComment')  || {}).value || '').trim();
  var ratingEl = document.querySelector('input[name="rating"]:checked');
  var ok = true;

  if (!orderId) {
    showToast('Please select an order to review.', 'warning');
    ok = false;
  }
  if (!ratingEl) {
    showToast('Please select a star rating.', 'warning');
    ok = false;
  }
  if (!comment) {
    showErr('fbComment', 'Please write a comment about your experience');
    ok = false;
  } else {
    clearErr('fbComment');
  }
  if (!ok) return;

  // Check not already reviewed
  var feedbacks = load('feedbacks', []);
  if (feedbacks.some(function(f) { return f.orderId === orderId; })) {
    showToast('You have already reviewed this order.', 'warning');
    return;
  }

  // Get product name from order
  var orders   = load('orders', []);
  var order    = orders.find(function(o) { return o.id === orderId; });
  var product  = order ? order.items.map(function(i) { return i.name; }).join(', ') : '—';

  feedbacks.push({
    id:       'FB-' + Date.now(),
    uid:      user.id,
    user:     user.name,
    orderId:  orderId,
    product:  product,
    rating:   parseInt(ratingEl.value, 10),
    comment:  comment,
    date:     new Date().toISOString().slice(0,10),
  });

  save('feedbacks', feedbacks);
  showToast('Thank you for your feedback!', 'success');
  setTimeout(function() { location.href = 'orders.html'; }, 1200);
}
