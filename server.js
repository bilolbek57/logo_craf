
const axios = require('axios');

const BOT_TOKEN = '8853571834:AAEwq3rwFfv08D2xLtBMgD3yqGLFzhZQofI';
const CHAT_ID = '-1003960352007';
'use strict';

const express = require('express');
const fs      = require('fs');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// Path to the orders storage file (auto-created on first order)
const ORDERS_FILE = path.join(__dirname, 'orders.json');

// ── Middleware ────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));

// Serve all static frontend files from this directory
app.use(express.static(path.join(__dirname)));

// ── Helpers ───────────────────────────────────────────

/** Load existing orders array from orders.json (returns [] if missing/corrupt) */
function loadOrders() {
  if (!fs.existsSync(ORDERS_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')); }
  catch { return []; }
}

/** Append one order to orders.json */
function saveOrder(order) {
  const orders = loadOrders();
  orders.push(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf8');
}

// ── POST /api/order ───────────────────────────────────
app.post('/api/order', async (req, res) => {
  const body = req.body || {};

  // Destructure every field that the frontend form sends
  const fullName         = typeof body.fullName         === 'string' ? body.fullName.trim()         : '';
  const telegramUsername = typeof body.telegramUsername  === 'string' ? body.telegramUsername.trim()  : '';
  const email            = typeof body.email            === 'string' ? body.email.trim()            : '';
  const brand            = typeof body.brand            === 'string' ? body.brand.trim()            : '';
  const slogan           = typeof body.slogan           === 'string' ? body.slogan.trim()           : '';
  const colors           = Array.isArray(body.colors)   ? body.colors   : [];
  const style            = typeof body.style            === 'string' ? body.style.trim()            : '';
  const font             = typeof body.font             === 'string' ? body.font.trim()             : '';
  const category         = typeof body.category         === 'string' ? body.category.trim()         : '';
  const notes            = typeof body.notes            === 'string' ? body.notes.trim()            : '';
  const pkg              = typeof body.package          === 'string' ? body.package.trim()          : '';
  const hasInspiration   = body.hasInspiration === true;

  // Required-field validation (same rules as the frontend)
  if (!fullName)  return res.status(400).json({ error: 'Full name is required.' });
  if (!telegramUsername) return res.status(400).json({ error: 'Telegram username is required.' });
  if (!email)     return res.status(400).json({ error: 'Email is required.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Enter a valid email.' });
  if (!brand)     return res.status(400).json({ error: 'Brand name is required.' });

  // Build the order record
  const order = {
    id:               Date.now(),
    fullName,
    telegramUsername: telegramUsername.replace(/^@/, ''),
    email,
    brand,
    slogan:           slogan      || null,
    colors,
    style:            style       || null,
    font:             font        || null,
    category:         category    || null,
    notes:            notes       || null,
    package:          pkg         || 'Premium',
    hasInspiration,
    createdAt:        new Date().toISOString(),
  };

  // Persist to orders.json
  try {
    saveOrder(order);
    console.log(`[LogoCraft] ✓ Order #${order.id} saved — ${order.fullName} (@${order.telegramUsername})`);



    await axios.post(
  `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
  {
    chat_id: CHAT_ID,
    text:
`🆕 NEW ORDER

👤 ${order.fullName}
📩 @${order.telegramUsername}
📧 ${order.email}

🏷 Brand: ${order.brand}

🎨 Style: ${order.style || '-'}

📦 Package: ${order.package}

📝 Notes:
${order.notes || '-'}`
  }
);
  } catch (err) {
    console.error('[LogoCraft] Failed to write orders.json:', err.message);
    return res.status(500).json({ error: 'Failed to save your order. Please try again.' });
  }

  return res.json({ success: true });
});

// ── Fallback: serve index.html for all other GET routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ── Start ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[LogoCraft] Server running → http://localhost:${PORT}`);
  console.log(`[LogoCraft] Orders file   → ${ORDERS_FILE}`);
});
