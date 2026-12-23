
// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const csv = require('csv-parser');
const googleTrends = require('google-trends-api');
const { Pool } = require('pg');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'daraz',
  user: process.env.DB_USER || 'daraz',
  password: process.env.DB_PASSWORD || 'daraz',
});

app.use(cors());
app.use(bodyParser.json());
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters.');
}
app.use(session({
  name: 'daraz.sid',
  store: new PgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

// Prevent caching on all responses (especially your API endpoints)
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const USERS_CSV = path.join(__dirname, 'USERID.csv');
const INVENTORY_JSON = path.join(__dirname, '../public/inventory.json');
const CUSTOMER_CSV = path.join(__dirname, '..', 'customer.csv');

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      sn_no INTEGER PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer'
    );
  `);
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'customer'"
  );

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      product_id TEXT PRIMARY KEY,
      sn_no INTEGER,
      image TEXT,
      product_name TEXT,
      product_category TEXT,
      description TEXT,
      brand_name TEXT,
      base_price NUMERIC,
      selling_price NUMERIC,
      stock_left INTEGER,
      restock_threshold INTEGER,
      last_restocked_date TEXT,
      sales_volume INTEGER
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      order_id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(sn_no),
      total NUMERIC(12, 2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'demo_placed',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(
    'ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(sn_no)'
  );

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(product_id),
      product_name TEXT NOT NULL,
      unit_price NUMERIC(12, 2) NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      PRIMARY KEY (order_id, product_id)
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product_reviews (
      review_id BIGSERIAL PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(sn_no) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (product_id, user_id)
    );
  `);

  if ((await pool.query('SELECT COUNT(*)::int AS count FROM users')).rows[0].count === 0) {
    const users = fs.existsSync(USERS_CSV) ? await readCSV(USERS_CSV) : [];
    for (const user of users) {
      await pool.query(
        `INSERT INTO users (sn_no, user_id, email, password, name)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (sn_no) DO NOTHING`,
        [
          Number(user['sn.no'] || user['﻿sn.no']),
          user['user-id'],
          user.email.trim(),
          user.password.trim(),
          user.name.trim()
        ]
      );
    }
  }

  if ((await pool.query('SELECT COUNT(*)::int AS count FROM products')).rows[0].count === 0) {
    const inventory = await readJSON(INVENTORY_JSON);
    for (const item of inventory) {
      await pool.query(
        `INSERT INTO products (
           product_id, sn_no, image, product_name, product_category, description,
           brand_name, base_price, selling_price, stock_left, restock_threshold,
           last_restocked_date, sales_volume
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (product_id) DO NOTHING`,
        [
          item.product_id, item.sn_no, item.image, item.product_name,
          item.product_category, item.description, item.brand_name,
          item.base_price, item.selling_price, item.stock_left,
          item.restock_threshold, item.last_restocked_date, item.sales_volume
        ]
      );
    }
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (!adminEmail || adminPassword.length < 16) {
    throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 16 characters in .env.');
  }

  const existingAdmin = await pool.query(
    'SELECT sn_no, user_id, password, role FROM users WHERE LOWER(email) = $1',
    [adminEmail]
  );
  if (existingAdmin.rows.length) {
    const admin = existingAdmin.rows[0];
    const passwordIsHashed = /^\$2[aby]\$/.test(admin.password);
    const passwordMatches = passwordIsHashed && await bcrypt.compare(adminPassword, admin.password);
    if (!passwordMatches || admin.role !== 'admin') {
      const passwordHash = passwordMatches ? admin.password : await bcrypt.hash(adminPassword, 12);
      await pool.query(
        "UPDATE users SET password = $1, role = 'admin' WHERE sn_no = $2",
        [passwordHash, admin.sn_no]
      );
    }
  } else {
    const nextSerial = await pool.query(
      'SELECT COALESCE(MAX(sn_no), 0) + 1 AS next_sn FROM users'
    );
    const serial = Number(nextSerial.rows[0].next_sn);
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await pool.query(
      `INSERT INTO users (sn_no, user_id, email, password, name, role)
       VALUES ($1, $2, $3, $4, $5, 'admin')`,
      [serial, `u${serial.toString().padStart(3, '0')}`, adminEmail, passwordHash, 'Administrator']
    );
  }
}

const readCSV = (filePath) =>
  new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', reject);
  });

const readJSON = (filePath) =>
  new Promise((resolve, reject) => {
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) return reject(err);
      try {
        resolve(JSON.parse(data));
      } catch (e) {
        reject(e);
      }
    });
  });

const writeJSON = (filePath, data) =>
  new Promise((resolve, reject) => {
    fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

const toPublicUser = (user) => ({
  sn_no: user.sn_no,
  user_id: user.user_id,
  email: user.email,
  name: user.name,
  role: user.role,
});

async function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }

  try {
    const result = await pool.query(
      'SELECT sn_no, user_id, email, name, role FROM users WHERE sn_no = $1',
      [req.session.userId]
    );
    if (!result.rows.length) {
      req.session.destroy(() => {});
      return res.status(401).json({ error: 'Please sign in to continue.' });
    }
    req.user = result.rows[0];
    next();
  } catch (err) {
    console.error('Authentication lookup error:', err);
    res.status(500).json({ error: 'Unable to verify your account.' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access is required.' });
  }
  next();
}

app.get('/api/session', async (req, res) => {
  if (!req.session.userId) return res.json({ user: null });

  try {
    const result = await pool.query(
      'SELECT sn_no, user_id, email, name, role FROM users WHERE sn_no = $1',
      [req.session.userId]
    );
    res.json({ user: result.rows.length ? toPublicUser(result.rows[0]) : null });
  } catch (err) {
    console.error('Session lookup error:', err);
    res.status(500).json({ error: 'Unable to load your session.' });
  }
});

app.post('/signout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Signout error:', err);
      return res.status(500).json({ error: 'Unable to sign out.' });
    }
    res.clearCookie('daraz.sid', { httpOnly: true, sameSite: 'lax' });
    res.json({ success: true });
  });
});

// User signup route
app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !password.trim()
  )
    return res.status(400).json({ error: 'Missing fields' });

  try {
    const existing = await pool.query(
      'SELECT 1 FROM users WHERE LOWER(email) = LOWER($1)',
      [email.trim()]
    );
    if (existing.rows.length) return res.status(409).json({ error: 'Email already registered' });

    const nextSerial = await pool.query(
      'SELECT COALESCE(MAX(sn_no), 0) + 1 AS next_sn FROM users'
    );
    const sn = Number(nextSerial.rows[0].next_sn);
    const userId = `u${sn.toString().padStart(3, '0')}`;
    const passwordHash = await bcrypt.hash(password.trim(), 12);
    await pool.query(
      `INSERT INTO users (sn_no, user_id, email, password, name)
       VALUES ($1, $2, $3, $4, $5)`,
      [sn, userId, email.trim(), passwordHash, name.trim()]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// // User signin route
// app.post('/signin', async (req, res) => {
//   const { email, password } = req.body;
//   if (!email || !password)
//     return res.status(400).json({ error: 'Missing email or password' });

//   try {
//     const users = await readCSV(USERS_CSV);
//     const match = users.find(
//       (u) =>
//         (u.email || '').trim().toLowerCase() === email.trim().toLowerCase() &&
//         (u.password || '').trim() === password.trim()
//     );

//     if (match) return res.json({ success: true });
//     else return res.status(401).json({ error: 'Invalid credentials' });
//   } catch (err) {
//     console.error('Signin error:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

app.post('/signin', async (req, res) => {
  const { email, password } = req.body;
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password.trim()
  )
    return res.status(400).json({ error: 'Missing email or password' });

  try {
    const result = await pool.query(
      `SELECT sn_no, user_id, email, name, password, role
       FROM users
       WHERE LOWER(email) = LOWER($1)`,
      [email.trim()]
    );

    const match = result.rows[0];
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const storedPasswordIsHashed = /^\$2[aby]\$/.test(match.password);
    const passwordMatches = storedPasswordIsHashed
      ? await bcrypt.compare(password.trim(), match.password)
      : match.password === password.trim();
    if (!passwordMatches) return res.status(401).json({ error: 'Invalid credentials' });

    if (!storedPasswordIsHashed) {
      const passwordHash = await bcrypt.hash(password.trim(), 12);
      await pool.query('UPDATE users SET password = $1 WHERE sn_no = $2', [passwordHash, match.sn_no]);
    }

    await new Promise((resolve, reject) => {
      req.session.regenerate((err) => (err ? reject(err) : resolve()));
    });
    req.session.userId = match.sn_no;
    await new Promise((resolve, reject) => {
      req.session.save((err) => (err ? reject(err) : resolve()));
    });
    res.json({ success: true, user: toPublicUser(match) });
  } catch (err) {
    console.error('Signin error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/checkout', requireAuth, async (req, res) => {
  const cart = req.body && req.body.cart;
  if (!Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const requestedQuantities = new Map();
  for (const item of cart) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      return res.status(400).json({ error: 'The cart contains an invalid item.' });
    }
    const id = item.id.trim();
    requestedQuantities.set(id, (requestedQuantities.get(id) || 0) + item.quantity);
  }

  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query('BEGIN');
    transactionStarted = true;

    const productResult = await client.query(
      `SELECT product_id, product_name, product_category, base_price, selling_price, stock_left
       FROM products
       WHERE product_id = ANY($1::text[])
       FOR UPDATE`,
      [[...requestedQuantities.keys()]]
    );
    const productsById = new Map(productResult.rows.map((product) => [product.product_id, product]));

    if (productsById.size !== requestedQuantities.size) {
      await client.query('ROLLBACK');
      transactionStarted = false;
      return res.status(404).json({ error: 'One or more products are no longer available.' });
    }

    const orderItems = [];
    let total = 0;
    for (const [productId, quantity] of requestedQuantities) {
      const product = productsById.get(productId);
      if (quantity > Number(product.stock_left)) {
        await client.query('ROLLBACK');
        transactionStarted = false;
        return res.status(409).json({ error: `${product.product_name} does not have enough stock.` });
      }

      const sellingPrice = Number(product.selling_price) || 0;
      const basePrice = Number(product.base_price) || 0;
      const trendScore = categoryTrendScores[product.product_category] || 0;
      const unitPrice = getDynamicPrice(sellingPrice, trendScore, basePrice);
      total += unitPrice * quantity;
      orderItems.push({ product, productId, quantity, unitPrice });
    }

    total = Number(total.toFixed(2));
    const orderResult = await client.query(
      'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING order_id',
      [req.user.sn_no, total]
    );
    const orderId = orderResult.rows[0].order_id;

    for (const { product, productId, quantity, unitPrice } of orderItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, productId, product.product_name, unitPrice, quantity]
      );
      await client.query(
        'UPDATE products SET stock_left = stock_left - $1 WHERE product_id = $2',
        [quantity, productId]
      );
    }

    await client.query('COMMIT');
    transactionStarted = false;
    res.status(201).json({
      success: true,
      orderId,
      total: total.toFixed(2),
      message: 'Demo order placed. No payment was processed.',
    });
  } catch (err) {
    if (transactionStarted) {
      await client.query('ROLLBACK').catch((rollbackError) => {
        console.error('Checkout rollback error:', rollbackError);
      });
    }
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Unable to place your order right now.' });
  } finally {
    client.release();
  }
});

app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const productExists = await pool.query(
      'SELECT 1 FROM products WHERE product_id = $1',
      [req.params.id]
    );
    if (!productExists.rows.length) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const [reviewResult, summaryResult] = await Promise.all([
      pool.query(
        `SELECT r.review_id, r.rating, r.comment, r.created_at, u.name AS reviewer_name
         FROM product_reviews r
         JOIN users u ON u.sn_no = r.user_id
         WHERE r.product_id = $1
         ORDER BY r.created_at DESC`,
        [req.params.id]
      ),
      pool.query(
        `SELECT COUNT(*)::int AS count, COALESCE(AVG(rating), 0) AS average
         FROM product_reviews WHERE product_id = $1`,
        [req.params.id]
      ),
    ]);
    res.json({
      reviews: reviewResult.rows,
      count: summaryResult.rows[0].count,
      averageRating: Number(summaryResult.rows[0].average),
    });
  } catch (err) {
    console.error('Product review load error:', err);
    res.status(500).json({ error: 'Unable to load product feedback.' });
  }
});

app.post('/api/products/:id/reviews', requireAuth, async (req, res) => {
  const rating = Number(req.body && req.body.rating);
  const comment = typeof (req.body && req.body.comment) === 'string'
    ? req.body.comment.trim()
    : '';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment || comment.length > 2000) {
    return res.status(400).json({ error: 'Choose 1–5 stars and enter feedback (up to 2000 characters).' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO product_reviews (product_id, user_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (product_id, user_id)
       DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, created_at = NOW()
       RETURNING review_id, rating, comment, created_at`,
      [req.params.id, req.user.sn_no, rating, comment]
    );
    res.status(201).json({
      success: true,
      review: { ...result.rows[0], reviewer_name: req.user.name },
    });
  } catch (err) {
    if (err.code === '23503') {
      return res.status(404).json({ error: 'Product not found.' });
    }
    console.error('Product review save error:', err);
    res.status(500).json({ error: 'Unable to save your feedback.' });
  }
});

app.get('/api/admin/products', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY sn_no');
    res.json({ products: result.rows });
  } catch (err) {
    console.error('Admin product list error:', err);
    res.status(500).json({ error: 'Unable to load products.' });
  }
});

app.post('/api/admin/products', requireAuth, requireAdmin, async (req, res) => {
  const product = req.body || {};
  const name = typeof product.product_name === 'string' ? product.product_name.trim() : '';
  const category = typeof product.product_category === 'string'
    ? product.product_category.trim()
    : '';
  const basePrice = Number(product.base_price);
  const sellingPrice = Number(product.selling_price);
  const stock = Number(product.stock_left);
  const restockThreshold = product.restock_threshold === undefined
    ? 0
    : Number(product.restock_threshold);

  if (
    !name ||
    !category ||
    !Number.isFinite(basePrice) ||
    basePrice < 0 ||
    !Number.isFinite(sellingPrice) ||
    sellingPrice <= 0 ||
    !Number.isSafeInteger(stock) ||
    stock < 0 ||
    !Number.isSafeInteger(restockThreshold) ||
    restockThreshold < 0
  ) {
    return res.status(400).json({ error: 'Enter a name, category, valid prices, and non-negative whole-number stock values.' });
  }

  try {
    const nextSerial = await pool.query(
      'SELECT COALESCE(MAX(sn_no), 0) + 1 AS next_sn FROM products'
    );
    const serial = Number(nextSerial.rows[0].next_sn);
    const result = await pool.query(
      `INSERT INTO products (
         product_id, sn_no, image, product_name, product_category, description,
         brand_name, base_price, selling_price, stock_left, restock_threshold,
         last_restocked_date, sales_volume
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,0)
       RETURNING *`,
      [
        randomUUID(),
        serial,
        (typeof product.image === 'string' && product.image.trim()) || '/logo192.png',
        name,
        category,
        typeof product.description === 'string' ? product.description.trim() : '',
        typeof product.brand_name === 'string' ? product.brand_name.trim() : '',
        basePrice,
        sellingPrice,
        stock,
        restockThreshold,
        new Date().toISOString().slice(0, 10),
      ]
    );
    res.status(201).json({ product: result.rows[0] });
  } catch (err) {
    console.error('Admin product create error:', err);
    res.status(500).json({ error: 'Unable to add this product.' });
  }
});

app.put('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
  const product = req.body || {};
  const name = typeof product.product_name === 'string' ? product.product_name.trim() : '';
  const category = typeof product.product_category === 'string'
    ? product.product_category.trim()
    : '';
  const basePrice = Number(product.base_price);
  const sellingPrice = Number(product.selling_price);
  const stock = Number(product.stock_left);
  const restockThreshold = Number(product.restock_threshold);

  if (
    !name ||
    !category ||
    !Number.isFinite(basePrice) ||
    basePrice < 0 ||
    !Number.isFinite(sellingPrice) ||
    sellingPrice <= 0 ||
    !Number.isSafeInteger(stock) ||
    stock < 0 ||
    !Number.isSafeInteger(restockThreshold) ||
    restockThreshold < 0
  ) {
    return res.status(400).json({ error: 'Enter a name, category, valid prices, and non-negative whole-number stock values.' });
  }

  try {
    const result = await pool.query(
      `UPDATE products
       SET product_name = $1,
           product_category = $2,
           brand_name = $3,
           image = $4,
           description = $5,
           base_price = $6,
           selling_price = $7,
           stock_left = $8,
           restock_threshold = $9
       WHERE product_id = $10
       RETURNING *`,
      [
        name,
        category,
        typeof product.brand_name === 'string' ? product.brand_name.trim() : '',
        (typeof product.image === 'string' && product.image.trim()) || '/logo192.png',
        typeof product.description === 'string' ? product.description.trim() : '',
        basePrice,
        sellingPrice,
        stock,
        restockThreshold,
        req.params.id,
      ]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product: result.rows[0] });
  } catch (err) {
    console.error('Admin product update error:', err);
    res.status(500).json({ error: 'Unable to update this product.' });
  }
});

app.post('/api/admin/products/:id/stock', requireAuth, requireAdmin, async (req, res) => {
  const quantity = Number(req.body && req.body.quantity);
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    return res.status(400).json({ error: 'Stock to add must be a positive whole number.' });
  }

  try {
    const result = await pool.query(
      `UPDATE products SET stock_left = stock_left + $1
       WHERE product_id = $2
       RETURNING product_id, product_name, stock_left`,
      [quantity, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product: result.rows[0] });
  } catch (err) {
    console.error('Admin stock update error:', err);
    res.status(500).json({ error: 'Unable to update stock.' });
  }
});

app.get('/api/admin/orders', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        o.order_id,
        o.total,
        o.status,
        o.created_at,
        u.name AS customer_name,
        u.email AS customer_email,
        COALESCE(
          json_agg(json_build_object(
            'product_id', oi.product_id,
            'product_name', oi.product_name,
            'quantity', oi.quantity,
            'unit_price', oi.unit_price
          ) ORDER BY oi.product_name) FILTER (WHERE oi.product_id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM orders o
      LEFT JOIN users u ON u.sn_no = o.user_id
      LEFT JOIN order_items oi ON oi.order_id = o.order_id
      GROUP BY o.order_id, u.name, u.email
      ORDER BY o.created_at DESC
    `);
    res.json({ orders: result.rows });
  } catch (err) {
    console.error('Admin order list error:', err);
    res.status(500).json({ error: 'Unable to load order history.' });
  }
});


let categoryTrendScores = {};

async function fetchTrendScore(keyword) {
  try {
    const results = await googleTrends.interestOverTime({
      keyword,
      startTime: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      geo: '',
    });
    const data = JSON.parse(results);
    if (!data.default || !data.default.timelineData) return 0;
    const scores = data.default.timelineData.map((d) => d.value[0]);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    return avgScore;
  } catch (err) {
    console.error('Google Trends fetch error:', err);
    return 0;
  }
}

async function updateCategoryTrends() {
  try {
    const inventory = await pool.query(
      'SELECT DISTINCT product_category FROM products WHERE product_category IS NOT NULL'
    );
    const categories = inventory.rows.map((item) => item.product_category);
    for (const cat of categories) {
      const score = await fetchTrendScore(cat);
      categoryTrendScores[cat] = score;
    }
    console.log('Updated Google Trends scores:', categoryTrendScores);
  } catch (e) {
    console.error('Error updating trends:', e);
  }
}

// Products route
app.get('/products', async (req, res) => {
  try {
    const inventory = await pool.query('SELECT * FROM products ORDER BY sn_no');
    const products = inventory.rows.map((item) => {
      const basePrice = Number(item.base_price) || 0;
      const sellingPrice = Number(item.selling_price) || 0;
      const trendScore = categoryTrendScores[item.product_category] || 0;
      const dynamicPrice = getDynamicPrice(sellingPrice, trendScore, basePrice);
      const discountPercent = getDiscountPercent(sellingPrice, dynamicPrice);

      return {
        ...item,
        dynamicPrice,
        discountPercent,
      };
    });
    res.json({ products });
  } catch (err) {
    console.error('Error loading products:', err);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

// Calculate dynamic price with min 1% discount, max 20%, never below cost price
function getDynamicPrice(sellingPrice, trendScore, basePrice = 0) {
  const maxDiscountPercent = 0.20; // max 20%
  const factor = trendScore / 100;

  const trendDiscount = maxDiscountPercent * factor;
  const minDiscount = 0.01; // min 1%

  const effectiveDiscount = Math.max(minDiscount, trendDiscount);

  let dynamicPrice = sellingPrice * (1 - effectiveDiscount);

  if (dynamicPrice < basePrice) {
    dynamicPrice = basePrice;
  }

  return parseFloat(dynamicPrice.toFixed(2));
}

// Discount % based on selling price vs dynamic price
function getDiscountPercent(sellingPrice, dynamicPrice) {
  if (!sellingPrice || !dynamicPrice || dynamicPrice >= sellingPrice) return 0;
  return Math.round(((sellingPrice - dynamicPrice) / sellingPrice) * 100);
}

// Pricing API route
app.get('/api/pricing/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const inventory = await pool.query(
      'SELECT * FROM products WHERE product_id = $1',
      [id]
    );
    if (!inventory.rows.length) return res.status(404).json({ error: 'Product not found' });
    const product = inventory.rows[0];

    const basePrice = parseFloat(product.base_price) || 0;      // cost price
    const sellingPrice = parseFloat(product.selling_price) || 0; // MSRP
    const trendScore = categoryTrendScores[product.product_category] || 0;

    const dynamicPrice = getDynamicPrice(sellingPrice, trendScore, basePrice);
    const discountPercent = getDiscountPercent(sellingPrice, dynamicPrice);

    res.json({
      basePrice: sellingPrice.toFixed(2),   // crossed out price in UI
      finalPrice: dynamicPrice.toFixed(2),  // discounted price
      discountPercent,
    });
  } catch (err) {
    console.error('Error in /api/pricing:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

const buildDir = path.join(__dirname, '..', 'build');
if (fs.existsSync(buildDir)) {
  app.use(express.static(buildDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && req.accepts('html')) {
      return res.sendFile(path.join(buildDir, 'index.html'));
    }
    next();
  });
}

async function startServer() {
  try {
    await initializeDatabase();
    updateCategoryTrends();
    setInterval(updateCategoryTrends, 60 * 60 * 1000);
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  }
}

startServer();
