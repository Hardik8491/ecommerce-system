// ═══════════════════════════════════════
//  storage.js — localStorage helpers
// ═══════════════════════════════════════

function setData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage write failed:', e);
  }
}

function getData(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error('Storage read failed:', e);
    return fallback;
  }
}

function removeData(key) {
  localStorage.removeItem(key);
}

function clearAllData() {
  localStorage.clear();
}
