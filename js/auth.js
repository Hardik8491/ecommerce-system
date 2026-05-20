// ── Login ──
function doLogin(e) {
  e.preventDefault();
  var email = document.getElementById('email').value.trim();
  var pass  = document.getElementById('password').value;
  var ok    = true;

  if (!isEmail(email)) { showErr('email', 'Enter a valid email'); ok = false; } else clearErr('email');
  if (!pass)            { showErr('password', 'Password is required'); ok = false; } else clearErr('password');
  if (!ok) return;

  var users = load('users', []);
  var user  = users.find(function(u) { return u.email === email && u.password === pass; });

  if (!user) { showErr('password', 'Wrong email or password'); return; }

  save('currentUser', user);
  showToast('Welcome, ' + user.name + '!', 'success');
  setTimeout(function() {
    location.href = user.role === 'admin' ? 'admin.html' : 'home.html';
  }, 600);
}

// ── Register ──
function doRegister(e) {
  e.preventDefault();
  var name  = document.getElementById('reg-name').value.trim();
  var email = document.getElementById('reg-email').value.trim();
  var phone = document.getElementById('reg-phone').value.trim();
  var pass  = document.getElementById('reg-pass').value;
  var conf  = document.getElementById('reg-conf').value;
  var addr  = document.getElementById('reg-addr').value.trim();
  var city  = document.getElementById('reg-city').value.trim();
  var state = document.getElementById('reg-state').value;
  var zip   = document.getElementById('reg-zip').value.trim();
  var ok    = true;

  if (!name)            { showErr('reg-name',  'Name is required');            ok = false; } else clearErr('reg-name');
  if (!isEmail(email))  { showErr('reg-email', 'Enter a valid email');         ok = false; } else clearErr('reg-email');
  if (!isPhone(phone))  { showErr('reg-phone', 'Enter a valid 10-digit phone');ok = false; } else clearErr('reg-phone');
  if (pass.length < 6)  { showErr('reg-pass',  'Min 6 characters');            ok = false; } else clearErr('reg-pass');
  if (pass !== conf)    { showErr('reg-conf',  'Passwords do not match');       ok = false; } else clearErr('reg-conf');
  if (!addr)            { showErr('reg-addr',  'Address is required');          ok = false; } else clearErr('reg-addr');
  if (!city)            { showErr('reg-city',  'City is required');             ok = false; } else clearErr('reg-city');
  if (!state)           { showErr('reg-state', 'Select a state');              ok = false; } else clearErr('reg-state');
  if (!/^\d{6}$/.test(zip)) { showErr('reg-zip', 'Enter 6-digit PIN');         ok = false; } else clearErr('reg-zip');
  if (!ok) return;

  var users = load('users', []);
  if (users.find(function(u) { return u.email === email; })) {
    showErr('reg-email', 'Email already registered'); return;
  }

  users.push({ id: Date.now(), name:name, email:email, password:pass, phone:phone, role:'customer', address:addr, city:city, state:state, zip:zip, joined: new Date().toISOString().slice(0,10) });
  save('users', users);
  showToast('Account created! Please log in.', 'success');
  setTimeout(function() { location.href = 'login.html'; }, 1000);
}

// ── Toggle password ──
function togglePwd(btnEl, inputId) {
  var inp = document.getElementById(inputId);
  var isHidden = inp.type === 'password';
  inp.type = isHidden ? 'text' : 'password';
  btnEl.innerHTML = '<i data-lucide="' + (isHidden ? 'eye-off' : 'eye') + '" style="width:16px;height:16px"></i>';
  lucide.createIcons();
}
