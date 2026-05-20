// ── Storage helpers ──
function save(key, val)  { try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) { console.warn('save failed', e); } }
function load(key, def)  { try { var v = localStorage.getItem(key); return v !== null ? JSON.parse(v) : def; } catch(e) { return def; } }
function remove(key)     { try { localStorage.removeItem(key); } catch(e) {} }

// ── App version — bump this to force re-seed ──
var APP_VERSION = '2.0';

// ── Dummy products ──
var PRODUCTS = [
  { id:1,  name:'Laptop Pro',           cat:'Electronics',    price:65999, icon:'laptop',     desc:'Intel i7, 16GB RAM, 512GB SSD' },
  { id:2,  name:'Wireless Headphones',  cat:'Electronics',    price:8499,  icon:'headphones', desc:'Noise-cancelling, 30hr battery' },
  { id:3,  name:'Smartphone X',         cat:'Electronics',    price:39999, icon:'smartphone', desc:'6.5" AMOLED, 128GB storage' },
  { id:4,  name:'Smart TV 43"',         cat:'Electronics',    price:28999, icon:'tv',         desc:'4K UHD, Android TV built-in' },
  { id:5,  name:'Casual Shirt',         cat:'Clothing',       price:1299,  icon:'shirt',      desc:'Pure cotton, regular fit' },
  { id:6,  name:'Festive Kurti',        cat:'Clothing',       price:1599,  icon:'shirt',      desc:'Festive print, comfortable wear' },
  { id:7,  name:'Running Shoes',        cat:'Clothing',       price:3499,  icon:'footprints', desc:'Lightweight sole, mesh upper' },
  { id:8,  name:'Coffee Maker',         cat:'Home & Kitchen', price:4999,  icon:'coffee',     desc:'12-cup programmable brewer' },
  { id:9,  name:'Air Purifier',         cat:'Home & Kitchen', price:12999, icon:'wind',       desc:'True HEPA filter, 400 sq ft' },
  { id:10, name:'Cookware Set (5pc)',    cat:'Home & Kitchen', price:5999,  icon:'utensils',   desc:'Stainless steel, induction safe' },
  { id:11, name:'Leather Wallet',       cat:'Accessories',    price:999,   icon:'wallet',     desc:'Genuine leather, RFID block' },
  { id:12, name:'Smartwatch',           cat:'Accessories',    price:14999, icon:'watch',      desc:'GPS, health tracking, 7-day battery' },
];

// ── Dummy users ──
var USERS = [
  { id:1, name:'Admin',       email:'admin@shop.com', password:'admin123', phone:'9999999999', role:'admin',    city:'Mumbai',    address:'BKC, Bandra', state:'Maharashtra', zip:'400051', joined:'2024-01-01' },
  { id:2, name:'Priya Singh', email:'priya@shop.com', password:'user123',  phone:'9876543210', role:'customer', city:'Bengaluru', address:'Indiranagar', state:'Karnataka',   zip:'560038', joined:'2024-03-10' },
];

// ── Dummy orders ──
var ORDERS = [
  { id:'ORD-10001', uid:2, user:'Priya Singh', items:[{id:2,name:'Wireless Headphones',price:8499,qty:1,icon:'headphones'},{id:11,name:'Leather Wallet',price:999,qty:1,icon:'wallet'}], total:9498, status:'Delivered', date:'2024-04-10', method:'Credit Card' },
  { id:'ORD-10002', uid:2, user:'Priya Singh', items:[{id:5,name:'Casual Shirt',price:1299,qty:2,icon:'shirt'}], total:2598, status:'Confirmed', date:'2024-06-01', method:'UPI' },
  { id:'ORD-10003', uid:2, user:'Priya Singh', items:[{id:8,name:'Coffee Maker',price:4999,qty:1,icon:'coffee'}], total:4999, status:'In Transit', date:'2024-06-10', method:'Net Banking' },
];

// ── Dummy feedbacks ──
var FEEDBACKS = [
  { id:'FB-001', uid:2, user:'Priya Singh', orderId:'ORD-10001', product:'Wireless Headphones', rating:5, comment:'Great sound quality! Very comfortable to wear.', date:'2024-04-15' },
];

// ── Seed data — force re-seed when version changes ──
function seedData() {
  var storedVer = localStorage.getItem('appVersion');
  if (storedVer !== APP_VERSION) {
    // Version changed — clear old data and re-seed
    localStorage.removeItem('products');
    localStorage.removeItem('users');
    localStorage.removeItem('orders');
    localStorage.removeItem('feedbacks');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('cart');
    localStorage.removeItem('cartTotal');
    localStorage.setItem('appVersion', APP_VERSION);
  }
  if (!localStorage.getItem('products'))  save('products',  PRODUCTS);
  if (!localStorage.getItem('users'))     save('users',     USERS);
  if (!localStorage.getItem('orders'))    save('orders',    ORDERS);
  if (!localStorage.getItem('feedbacks')) save('feedbacks', FEEDBACKS);
}

seedData();
