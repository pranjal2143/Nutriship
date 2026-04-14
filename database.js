/* ============================================
   FixMyNutrition™ — Database (JSON File Storage)
   Tables: customers, orders
   No native dependencies needed — pure Node.js
   ============================================ */

const fs = require('fs');
const path = require('path');

// Database file path
const DB_PATH = path.join(__dirname, 'data.json');

// ============================================
// INITIALIZE DATABASE
// ============================================
function initDB() {
  if (!fs.existsSync(DB_PATH)) {
    const initialData = {
      customers: [],
      orders: [],
      nextCustomerId: 1,
      nextOrderId: 1
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2));
    console.log('✅ Database created at:', DB_PATH);
  } else {
    console.log('✅ Database loaded from:', DB_PATH);
  }
}

function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ============================================
// CUSTOMER OPERATIONS
// ============================================
function insertCustomer({ name, email, phone, message }) {
  const db = readDB();
  const customer = {
    id: db.nextCustomerId++,
    name,
    email,
    phone,
    message: message || '',
    created_at: new Date().toISOString()
  };
  db.customers.push(customer);
  writeDB(db);
  return customer;
}

function getAllCustomers() {
  const db = readDB();
  return db.customers.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function getCustomerCount() {
  const db = readDB();
  return db.customers.length;
}

// ============================================
// ORDER OPERATIONS
// ============================================
function insertOrder({ name, email, phone, address, flavor, quantity, pricePerUnit, totalPrice }) {
  const db = readDB();
  const order = {
    id: db.nextOrderId++,
    name,
    email,
    phone,
    address,
    flavor,
    quantity,
    price_per_unit: pricePerUnit,
    total_price: totalPrice,
    status: 'pending',
    created_at: new Date().toISOString()
  };
  db.orders.push(order);
  writeDB(db);
  return order;
}

function getAllOrders() {
  const db = readDB();
  return db.orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function getOrderById(id) {
  const db = readDB();
  return db.orders.find(o => o.id === parseInt(id));
}

function updateOrderStatus(id, status) {
  const db = readDB();
  const order = db.orders.find(o => o.id === parseInt(id));
  if (order) {
    order.status = status;
    writeDB(db);
    return true;
  }
  return false;
}

function getOrderCount() {
  const db = readDB();
  return db.orders.length;
}

function getTotalRevenue() {
  const db = readDB();
  return db.orders.reduce((sum, o) => sum + (o.total_price || 0), 0);
}

// Initialize on load
initDB();

// ============================================
// EXPORT
// ============================================
module.exports = {
  insertCustomer,
  getAllCustomers,
  getCustomerCount,
  insertOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getOrderCount,
  getTotalRevenue
};
