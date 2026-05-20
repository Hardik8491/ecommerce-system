function initProfile() {
  var user = requireAuth(false);
  if (!user) return;
  renderNavbar();
  populateProfile(user);
}

function populateProfile(user) {
  var orders = load('orders', []).filter(function(o) { return o.uid === user.id; });

  var setText = function(id, val) { var el = document.getElementById(id); if (el) el.textContent = val || '—'; };
  setText('pName',   user.name);
  setText('pEmail',  user.email);
  setText('pJoined', 'Member since ' + formatDate(user.joined));
  var cnt = document.getElementById('pOrders');
  if (cnt) cnt.textContent = orders.length;

  // Fill editable fields
  var fieldMap = { 'f-name':'name', 'f-email':'email', 'f-phone':'phone', 'f-address':'address', 'f-city':'city', 'f-state':'state', 'f-zip':'zip' };
  Object.keys(fieldMap).forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.value = user[fieldMap[id]] || '';
  });
}

function saveProfile(e) {
  e.preventDefault();
  var user = getUser();
  if (!user) return;

  var name    = (document.getElementById('f-name')    || {}).value;
  var email   = (document.getElementById('f-email')   || {}).value;
  var phone   = (document.getElementById('f-phone')   || {}).value;
  var address = (document.getElementById('f-address') || {}).value;
  var city    = (document.getElementById('f-city')    || {}).value;
  var state   = (document.getElementById('f-state')   || {}).value;
  var zip     = (document.getElementById('f-zip')     || {}).value;

  name  = name  ? name.trim()  : '';
  email = email ? email.trim() : '';
  phone = phone ? phone.trim() : '';

  var ok = true;
  if (!name)           { showErr('f-name',  'Name is required');            ok = false; } else clearErr('f-name');
  if (!isEmail(email)) { showErr('f-email', 'Enter a valid email');         ok = false; } else clearErr('f-email');
  if (!isPhone(phone)) { showErr('f-phone', 'Enter a valid 10-digit phone');ok = false; } else clearErr('f-phone');
  if (!ok) return;

  var updated = {
    id:       user.id,
    role:     user.role,
    password: user.password,
    joined:   user.joined,
    name:     name,
    email:    email,
    phone:    phone,
    address:  address ? address.trim() : '',
    city:     city    ? city.trim()    : '',
    state:    state   ? state.trim()   : '',
    zip:      zip     ? zip.trim()     : '',
  };

  // Update in users array
  var users = load('users', []);
  var idx   = users.findIndex(function(u) { return u.id === user.id; });
  if (idx !== -1) { users[idx] = updated; save('users', users); }

  // Update session
  save('currentUser', updated);
  showToast('Profile updated successfully!', 'success');
  populateProfile(updated);
  renderNavbar();
}
