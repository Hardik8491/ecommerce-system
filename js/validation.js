// ═══════════════════════════════════════
//  validation.js — Input validators
// ═══════════════════════════════════════

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

function validatePassword(password) {
  return String(password).length >= 6;
}

function validatePhone(phone) {
  return /^[0-9]{10}$/.test(String(phone).trim());
}

function validateZip(zip) {
  return /^[0-9]{5,6}$/.test(String(zip).trim());
}

function validateCardNumber(num) {
  return /^[0-9]{16}$/.test(String(num).replace(/\s/g, ''));
}

function validateCVV(cvv) {
  return /^[0-9]{3,4}$/.test(String(cvv).trim());
}

function validateUPI(upi) {
  return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(String(upi).trim());
}

function validateRequired(value) {
  return String(value).trim().length > 0;
}

// Show field error
function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.add('error');
  field.classList.remove('success');
  let errEl = field.parentElement.querySelector('.field-error');
  if (!errEl) {
    errEl = document.createElement('span');
    errEl.className = 'field-error';
    field.parentElement.appendChild(errEl);
  }
  errEl.innerHTML = `⚠ ${message}`;
}

// Clear field error
function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.remove('error');
  field.classList.add('success');
  const errEl = field.parentElement.querySelector('.field-error');
  if (errEl) errEl.remove();
}

// Attach live validation on blur
function attachLiveValidation(fieldId, validator, errorMsg) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.addEventListener('blur', () => {
    if (!validator(field.value)) {
      showError(fieldId, errorMsg);
    } else {
      clearError(fieldId);
    }
  });
}
