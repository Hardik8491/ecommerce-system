// ═══════════════════════════════════════
//  dummy-data.js — Seed localStorage
// ═══════════════════════════════════════

const DUMMY_PRODUCTS = [
  { id: 1,  name: 'Pro Laptop 15"',             category: 'Electronics',   price: 65999, stock: 12, icon: 'laptop',       description: 'Intel i7, 16GB RAM, 512GB SSD — built for power users' },
  { id: 2,  name: 'Noise-Cancelling Headphones',category: 'Electronics',   price: 8499,  stock: 30, icon: 'headphones',   description: 'Premium wireless audio with 30hr battery life' },
  { id: 3,  name: 'Smartphone Pro Max',          category: 'Electronics',   price: 79999, stock: 8,  icon: 'smartphone',   description: '6.7" AMOLED display, 200MP camera, 5000mAh' },
  { id: 4,  name: '4K Smart TV 55"',             category: 'Electronics',   price: 45999, stock: 5,  icon: 'tv',           description: 'Crystal UHD, Dolby Atmos, Google TV built-in' },
  { id: 5,  name: "Men's Casual Shirt",          category: 'Clothing',      price: 1299,  stock: 50, icon: 'shirt',        description: 'Premium cotton blend, relaxed fit, everyday wear' },
  { id: 6,  name: "Women's Kurta Set",           category: 'Clothing',      price: 1899,  stock: 40, icon: 'shirt',        description: 'Festive collection, hand-block print, with dupatta' },
  { id: 7,  name: 'Running Shoes',               category: 'Clothing',      price: 3499,  stock: 25, icon: 'footprints',   description: 'Lightweight mesh, responsive cushioning, anti-slip' },
  { id: 8,  name: 'Formal Trousers',             category: 'Clothing',      price: 1599,  stock: 35, icon: 'shirt',        description: 'Slim fit, wrinkle-resistant, office-ready fabric' },
  { id: 9,  name: 'Coffee Maker Deluxe',         category: 'Home & Kitchen',price: 4999,  stock: 20, icon: 'coffee',       description: 'Programmable 12-cup brewer with thermal carafe' },
  { id: 10, name: 'Air Purifier 360°',           category: 'Home & Kitchen',price: 12999, stock: 10, icon: 'wind',         description: 'True HEPA + activated carbon, covers 400 sq ft' },
  { id: 11, name: 'Stainless Steel Cookware Set',category: 'Home & Kitchen',price: 5999,  stock: 18, icon: 'utensils',     description: '5-piece tri-ply set, induction compatible, dishwasher safe' },
  { id: 12, name: 'Leather Wallet',              category: 'Accessories',   price: 999,   stock: 60, icon: 'wallet',       description: 'Genuine leather, RFID-blocking, slim minimalist design' },
  { id: 13, name: 'Smartwatch Series X',         category: 'Accessories',   price: 18999, stock: 15, icon: 'watch',        description: 'Health tracking, GPS, 10-day battery, always-on display' },
  { id: 14, name: 'Sunglasses UV400',            category: 'Accessories',   price: 2199,  stock: 45, icon: 'glasses',      description: 'Polarized lenses, titanium frame, UV400 protection' },
];

const DUMMY_USERS = [
  { id: 1001, name: 'Admin User',  email: 'admin@store.com', password: 'admin123', phone: '9876543210', role: 'admin',    country: 'India', state: 'Maharashtra', city: 'Mumbai',    address: '42 Corporate Park, BKC',        zip: '400051', joinDate: '2024-01-01' },
  { id: 1002, name: 'Riya Sharma', email: 'user@store.com',  password: 'user123',  phone: '9123456789', role: 'customer', country: 'India', state: 'Karnataka',   city: 'Bengaluru', address: '15 Indiranagar, 100 Ft Road',   zip: '560038', joinDate: '2024-03-15' },
  { id: 1003, name: 'Arjun Mehta', email: 'arjun@example.com',password:'pass123', phone: '9988776655', role: 'customer', country: 'India', state: 'Delhi',       city: 'New Delhi', address: '8 Connaught Place',             zip: '110001', joinDate: '2024-05-20' },
];

const DUMMY_ORDERS = [
  { id: 'ORD-2024-1001', userId: 1002, userName: 'Riya Sharma', products: [ { id: 2, name: 'Noise-Cancelling Headphones', price: 8499, qty: 1, icon: 'headphones' }, { id: 12, name: 'Leather Wallet', price: 999, qty: 2, icon: 'wallet' } ], total: 10497, status: 'Delivered',  date: '2024-04-10', paymentMethod: 'Credit Card', address: '15 Indiranagar, Bengaluru' },
  { id: 'ORD-2024-1002', userId: 1002, userName: 'Riya Sharma', products: [ { id: 5,  name: "Men's Casual Shirt",          price: 1299, qty: 1, icon: 'shirt'      } ],                                                                       total: 1299,  status: 'Confirmed',  date: '2024-06-01', paymentMethod: 'UPI',         address: '15 Indiranagar, Bengaluru' },
  { id: 'ORD-2024-1003', userId: 1003, userName: 'Arjun Mehta', products: [ { id: 1,  name: 'Pro Laptop 15"',               price: 65999,qty: 1, icon: 'laptop'     } ],                                                                       total: 65999, status: 'In Transit', date: '2024-06-05', paymentMethod: 'Net Banking',  address: '8 Connaught Place, Delhi'  },
  { id: 'ORD-2024-1004', userId: 1002, userName: 'Riya Sharma', products: [ { id: 9,  name: 'Coffee Maker Deluxe',          price: 4999, qty: 1, icon: 'coffee'     }, { id: 11, name: 'Stainless Steel Cookware Set', price: 5999, qty: 1, icon: 'utensils' } ], total: 10998, status: 'Cancelled',  date: '2024-05-20', paymentMethod: 'Credit Card', address: '15 Indiranagar, Bengaluru' },
];

const DUMMY_FEEDBACKS = [
  { id: 'FB-001', userId: 1002, userName: 'Riya Sharma', orderId: 'ORD-2024-1001', productName: 'Noise-Cancelling Headphones', rating: 5, comment: 'Absolutely love these! The noise cancellation is top-notch and the sound quality is amazing. Worth every rupee.', date: '2024-04-15' },
];

function seedDummyData() {
  if (!localStorage.getItem('products'))  setData('products',  DUMMY_PRODUCTS);
  if (!localStorage.getItem('users'))     setData('users',     DUMMY_USERS);
  if (!localStorage.getItem('orders'))    setData('orders',    DUMMY_ORDERS);
  if (!localStorage.getItem('feedbacks')) setData('feedbacks', DUMMY_FEEDBACKS);
}
