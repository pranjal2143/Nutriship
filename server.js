/* ============================================
   FixMyNutrition™ — Express API Server
   Port: 3000
   Endpoints:
     POST /api/customers    — Save customer contact form data
     POST /api/orders       — Place a new order
     GET  /api/admin/customers — View all customers
     GET  /api/admin/orders    — View all orders
     GET  /api/admin/stats     — Dashboard stats
     PATCH /api/admin/orders/:id — Update order status
   ============================================ */

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname)));

// Request logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// ============================================
// API ROUTES — Customer Data Collection
// ============================================

// POST /api/customers — Save customer contact data
app.post('/api/customers', (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Validation
    if (!name || !email || !phone) {
      return res.status(400).json({
        error: 'Missing required fields: name, email, and phone are required'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const customer = db.insertCustomer({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      message: (message || '').trim()
    });

    console.log(`✅ New customer saved: ${name} (ID: ${customer.id})`);

    res.status(201).json({
      success: true,
      message: 'Customer data saved successfully',
      customerId: customer.id
    });

  } catch (error) {
    console.error('❌ Error saving customer:', error.message);
    res.status(500).json({ error: 'Failed to save customer data' });
  }
});

// ============================================
// API ROUTES — Order Placement
// ============================================

// POST /api/orders — Place a new order
app.post('/api/orders', (req, res) => {
  try {
    const { name, email, phone, address, flavor, quantity, pricePerUnit, totalPrice } = req.body;

    // Validation
    if (!name || !email || !phone || !address || !flavor || !quantity) {
      return res.status(400).json({
        error: 'Missing required fields: name, email, phone, address, flavor, and quantity are required'
      });
    }

    // Flavor validation
    const validFlavors = ['chocolate', 'coffee'];
    if (!validFlavors.includes(flavor)) {
      return res.status(400).json({ error: 'Invalid flavor. Choose chocolate or coffee.' });
    }

    // Price validation
    const prices = { chocolate: 69, coffee: 79 };
    const expectedPrice = prices[flavor] * quantity;
    const actualPrice = totalPrice || expectedPrice;

    const order = db.insertOrder({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      flavor,
      quantity: parseInt(quantity),
      pricePerUnit: pricePerUnit || prices[flavor],
      totalPrice: actualPrice
    });

    console.log(`✅ New order placed: ${name} - ${quantity}x ${flavor} = ₹${actualPrice} (ID: ${order.id})`);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      orderId: order.id,
      orderDetails: {
        flavor,
        quantity,
        totalPrice: actualPrice
      }
    });

  } catch (error) {
    console.error('❌ Error placing order:', error.message);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// ============================================
// API ROUTES — Admin Dashboard
// ============================================

// GET /api/admin/customers — View all customers
app.get('/api/admin/customers', (req, res) => {
  try {
    const customers = db.getAllCustomers();
    res.json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    console.error('❌ Error fetching customers:', error.message);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// GET /api/admin/orders — View all orders
app.get('/api/admin/orders', (req, res) => {
  try {
    const orders = db.getAllOrders();
    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('❌ Error fetching orders:', error.message);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET /api/admin/stats — Dashboard summary
app.get('/api/admin/stats', (req, res) => {
  try {
    const customerCount = db.getCustomerCount();
    const orderCount = db.getOrderCount();
    const totalRevenue = db.getTotalRevenue();

    res.json({
      success: true,
      stats: {
        totalCustomers: customerCount,
        totalOrders: orderCount,
        totalRevenue: totalRevenue,
        avgOrderValue: orderCount > 0 ? (totalRevenue / orderCount).toFixed(2) : 0
      }
    });
  } catch (error) {
    console.error('❌ Error fetching stats:', error.message);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// PATCH /api/admin/orders/:id — Update order status
app.patch('/api/admin/orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Valid: ${validStatuses.join(', ')}`
      });
    }

    const order = db.getOrderById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    db.updateOrderStatus(id, status);
    console.log(`✅ Order #${id} status updated to: ${status}`);

    res.json({
      success: true,
      message: `Order #${id} status updated to ${status}`
    });

  } catch (error) {
    console.error('❌ Error updating order:', error.message);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// ============================================
// FALLBACK — Serve index.html for SPA
// ============================================
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
  console.log('');
  console.log('  🟣 FixMyNutrition™ Server');
  console.log('  ========================');
  console.log(`  🌐 Website:  http://localhost:${PORT}`);
  console.log(`  📡 API:      http://localhost:${PORT}/api`);
  console.log(`  📊 Admin:    http://localhost:${PORT}/api/admin/stats`);
  console.log('');
  console.log('  API Endpoints:');
  console.log('  POST   /api/customers         — Save customer data');
  console.log('  POST   /api/orders            — Place an order');
  console.log('  GET    /api/admin/customers    — View all customers');
  console.log('  GET    /api/admin/orders       — View all orders');
  console.log('  GET    /api/admin/stats        — Dashboard stats');
  console.log('  PATCH  /api/admin/orders/:id   — Update order status');
  console.log('');
});
