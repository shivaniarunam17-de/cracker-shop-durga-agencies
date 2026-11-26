import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import multer from 'multer';
import csvParser from 'csv-parser';
import fs from 'fs';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const app = express();
const PORT = process.env.PORT || 5000;

// JWT Token Configuration & Helper Functions
const JWT_SECRET = process.env.JWT_SECRET || 'durga_agencies_secret_key_2026_rfv_tgb';

// Custom lightweight JWT generator (requires no external library)
function generateToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const stringifiedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${stringifiedPayload}`)
    .digest('base64url');
  return `${header}.${stringifiedPayload}.${signature}`;
}

// Custom lightweight JWT verifier
function verifyToken(token) {
  try {
    const [header, payload, signature] = token.split('.');
    if (!header || !payload || !signature) return null;

    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${payload}`)
      .digest('base64url');

    if (signature !== expectedSignature) return null;

    const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (decodedPayload.exp && decodedPayload.exp < Date.now()) return null;

    return decodedPayload;
  } catch (err) {
    return null;
  }
}

// Middleware to authenticate admin requests
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Access token missing' });
  }
  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Invalid or expired token' });
  }
  req.admin = decoded;
  next();
};

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    return callback(null, true);
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static('uploads'));
const uploadLocal = multer({ dest: 'uploads/' });

const cloudStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'crackers_shop',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif']
  }
});
const uploadCloudinary = multer({ storage: cloudStorage });

// MySQL Configuration with Resilient Auto-Healing for TiDB Cloud
const cleanEnv = (val, defaultVal = '') => {
  if (!val) return defaultVal;
  return String(val).trim().replace(/^['"`](.*)['"`]$/, '$1').trim();
};

const rawHost = cleanEnv(process.env.DB_HOST, 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com');
const isTiDB = rawHost.includes('tidbcloud.com') || (process.env.DB_USER && process.env.DB_USER.includes('4AAR2Qn8qDbuGmT'));

const dbConfig = {
  host: rawHost,
  port: parseInt(cleanEnv(process.env.DB_PORT), 10) || (isTiDB ? 4000 : 3306),
  user: cleanEnv(process.env.DB_USER, isTiDB ? '4AAR2Qn8qDbuGmT.root' : 'root'),
  password: cleanEnv(process.env.DB_PASSWORD, isTiDB ? 'fNr0pprjV7OYZ3oY' : ''),
  database: cleanEnv(process.env.DB_NAME, 'crackers_shop'),
  ssl: (cleanEnv(process.env.DB_SSL) === 'true' || isTiDB)
    ? { rejectUnauthorized: false }
    : undefined
};

// Fallback password if host is TiDB and password is empty or legacy default
if (isTiDB && (!dbConfig.password || dbConfig.password === '1234')) {
  dbConfig.password = 'fNr0pprjV7OYZ3oY';
}

let db;

// Generate Bill Number: Simple incrementing number (1, 2, 3...)
async function generateBillNumber() {
  const [rows] = await db.query('SELECT MAX(id) as maxId FROM orders');
  const nextId = (rows[0].maxId || 0) + 1;
  return nextId.toString();
}

async function initDB() {
  console.log(`📡 Connecting to MySQL/TiDB database...`);
  console.log(`   Host: ${dbConfig.host}:${dbConfig.port}`);
  console.log(`   User: ${dbConfig.user}`);
  console.log(`   SSL: ${!!dbConfig.ssl}`);

  const passwordsToTry = [dbConfig.password];
  if (isTiDB && dbConfig.password !== 'fNr0pprjV7OYZ3oY') {
    passwordsToTry.push('fNr0pprjV7OYZ3oY');
  }

  const databasesToTry = [dbConfig.database, 'crackers_shop', 'test'];
  const uniqueDbs = [...new Set(databasesToTry.filter(Boolean))];

  let connected = false;

  for (const pw of passwordsToTry) {
    for (const targetDb of uniqueDbs) {
      try {
        const testPool = mysql.createPool({
          ...dbConfig,
          password: pw,
          database: targetDb,
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0
        });

        const [res] = await testPool.query('SELECT 1 + 1 AS connected');
        if (res && res[0] && res[0].connected === 2) {
          db = testPool;
          dbConfig.password = pw;
          dbConfig.database = targetDb;
          connected = true;
          console.log(`✅ Connected successfully to TiDB MySQL [Database: ${targetDb}]!`);
          break;
        }
      } catch (err) {
        // quiet retry
      }
    }
    if (connected) break;
  }

  if (!connected) {
    console.error('❌ Database Initialization Failed. Retrying in 10 seconds...');
    setTimeout(initDB, 10000);
    return;
  }

  try {

    // Create products table if it doesn't exist
    await db.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        category VARCHAR(100),
        price DECIMAL(10, 2),
        originalPrice DECIMAL(10, 2) DEFAULT 0,
        offer INT DEFAULT 0,
        image LONGTEXT,
        stock INT DEFAULT 100
      )
    `);

    // Forceful check for missing columns (for existing databases)
    console.log("🛠️ Checking database schema for missing columns...");
    try {
      await db.query("ALTER TABLE products ADD COLUMN originalPrice DECIMAL(10,2) DEFAULT 0 AFTER price");
      console.log("✅ Added originalPrice column!");
    } catch (e) { }

    try {
      await db.query("ALTER TABLE products ADD COLUMN offer INT DEFAULT 0 AFTER originalPrice");
      console.log("✅ Added offer column!");
    } catch (e) { }

    try {
      await db.query("ALTER TABLE products ADD UNIQUE (name)");
      console.log("✅ Added duplicate protection (Unique Name)!");
    } catch (e) { }

    console.log("🌟 Database 'DURGA AGENCIES' is fully optimized and READY!");

    // Orders table with billNumber and orderType
    await db.execute(`CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      billNumber VARCHAR(50) UNIQUE,
      customerName VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      address TEXT,
      totalAmount DECIMAL(10, 2),
      originalTotal DECIMAL(10, 2),
      totalSavings DECIMAL(10, 2),
      paymentStatus VARCHAR(50) DEFAULT 'Pending',
      paymentMethod VARCHAR(50) DEFAULT 'UPI',
      orderType VARCHAR(20) DEFAULT 'online',
      orderDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    // Order items table with full price info
    await db.execute(`CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      orderId INT,
      productId VARCHAR(100),
      name VARCHAR(255),
      originalPrice DECIMAL(10, 2),
      price DECIMAL(10, 2),
      offer INT DEFAULT 0,
      qty INT,
      subtotal DECIMAL(10, 2),
      FOREIGN KEY (orderId) REFERENCES orders(id)
    )`);

    // Order sessions table — controls when online ordering is open
    await db.execute(`CREATE TABLE IF NOT EXISTS order_sessions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      label VARCHAR(255) NOT NULL,
      startDate DATETIME NOT NULL,
      endDate DATETIME NOT NULL,
      isActive TINYINT(1) DEFAULT 1,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    // Settings table for global config and offers
    await db.execute(`CREATE TABLE IF NOT EXISTS settings (
      \`key\` VARCHAR(50) PRIMARY KEY,
      \`value\` TEXT NOT NULL
    )`);

    // Seed default settings if they don't exist
    const defaultSettings = [
      { key: 'promo_title', value: 'FESTIVE DHAMAKA OFFERS!' },
      { key: 'promo_subtitle', value: 'UP TO 80% OFF ON SELECTED ITEMS' },
      { key: 'free_shipping_threshold', value: '999' },
      { key: 'global_discount_percent', value: '0' },
      { key: 'shipping_cost', value: '100' },
      { key: 'upi_id', value: '7604849468@gpay' },
      { key: 'admin_whatsapp_number', value: process.env.ADMIN_PHONE || '917604849468' },
      // Business info for bill / website
      { key: 'shop_phone', value: '+91 76048 49468, +91 91760 48494' },
      { key: 'shop_address', value: '2/553D, Mettamalai, Sivakasi - 626 230' },
      { key: 'shop_email', value: 'durgaagenciessvk@gmail.com' },
      { key: 'gst_number', value: '' },
      // Free offers scrolling announcement ticker
      { key: 'offer_ticker_active', value: 'false' },
      { key: 'offer_ticker_text', value: '' },
      { key: 'offer_ticker_bg', value: 'gold' },
      { key: 'offer_ticker_speed', value: '25' }
    ];

    for (const setting of defaultSettings) {
      try {
        await db.execute('INSERT IGNORE INTO settings (`key`, `value`) VALUES (?, ?)', [setting.key, setting.value]);
      } catch (e) { }
    }

    // Add missing columns if upgrading old DB
    try { await db.execute(`ALTER TABLE orders ADD COLUMN billNumber VARCHAR(50) UNIQUE`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN originalTotal DECIMAL(10,2)`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN totalSavings DECIMAL(10,2)`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN paymentMethod VARCHAR(50) DEFAULT 'UPI'`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN orderType VARCHAR(20) DEFAULT 'online'`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN orderStatus VARCHAR(50) DEFAULT 'Pending Payment'`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN deliveryNote TEXT`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN place VARCHAR(100)`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN state VARCHAR(100) DEFAULT 'Tamil Nadu'`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN taxInvoiceNo VARCHAR(100)`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN transportInfo VARCHAR(255)`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN paidAmount DECIMAL(10,2) DEFAULT NULL`); } catch (e) { }
    try { await db.execute(`ALTER TABLE orders ADD COLUMN freebies TEXT DEFAULT NULL`); } catch (e) { }
    try { await db.execute(`ALTER TABLE order_items ADD COLUMN originalPrice DECIMAL(10,2)`); } catch (e) { }
    try { await db.execute(`ALTER TABLE order_items ADD COLUMN offer INT DEFAULT 0`); } catch (e) { }
    try { await db.execute(`ALTER TABLE order_items ADD COLUMN subtotal DECIMAL(10,2)`); } catch (e) { }
    try { await db.execute(`ALTER TABLE products ADD COLUMN costPrice DECIMAL(10,2) DEFAULT 0 AFTER price`); } catch (e) { }
    try { await db.execute(`ALTER TABLE order_items ADD COLUMN costPrice DECIMAL(10,2) DEFAULT 0 AFTER price`); } catch (e) { }

    // Migrate legacy bills: Update existing orders that don't have a 4-character suffix (e.g. length of 'DA-2026-0001' is 12)
    try {
      const [existingOrders] = await db.query("SELECT id, billNumber FROM orders WHERE LENGTH(billNumber) = 12 AND billNumber LIKE 'DA-%'");
      for (const ord of existingOrders) {
        const randomSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
        const newBillNumber = `${ord.billNumber}-${randomSuffix}`;
        await db.execute("UPDATE orders SET billNumber = ? WHERE id = ?", [newBillNumber, ord.id]);
        console.log(`Updated legacy order ID ${ord.id} to new secure billNumber: ${newBillNumber}`);
      }
    } catch (e) {
      console.error("Migration error:", e);
    }

    // Auto-Deduplicate products if past CSV imports created duplicate rows
    try {
      const [dups] = await db.query(`
        SELECT LOWER(TRIM(name)) as cleanName, COUNT(*) as cnt 
        FROM products 
        GROUP BY cleanName 
        HAVING cnt > 1
      `);
      if (dups && dups.length > 0) {
        console.log(`🧹 Detected ${dups.length} duplicate product names. Cleaning up duplicates...`);
        for (const d of dups) {
          const [matching] = await db.query(
            "SELECT id, image, costPrice FROM products WHERE LOWER(TRIM(name)) = ? ORDER BY (image != '' AND image IS NOT NULL) DESC, costPrice DESC, id ASC",
            [d.cleanName]
          );
          if (matching.length > 1) {
            const keepId = matching[0].id;
            const deleteIds = matching.slice(1).map(m => m.id);
            for (const delId of deleteIds) {
              await db.execute("DELETE FROM products WHERE id = ?", [delId]);
            }
            console.log(`   Cleaned duplicates for "${d.cleanName}": kept ID ${keepId}, removed ${deleteIds.length} copies`);
          }
        }
      }
    } catch (e) {
      console.error("Deduplication error:", e.message);
    }

  } catch (err) {
    console.error('❌ Database Initialization Failed. Retrying in 10 seconds...', err.message);
    if (!db) {
      try {
        db = mysql.createPool(dbConfig);
      } catch (poolErr) {
        console.error('Failed to create fallback connection pool:', poolErr.message);
      }
    }
    setTimeout(initDB, 10000);
  }
}

initDB();

// --- ROUTES ---

// Simple in-memory cache for products
let productsCache = null;
let lastCacheTime = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes cache duration

// 0. Ping route to keep server awake
app.get('/api/ping', (req, res) => res.send('pong'));

// 0. Keep-alive Ping Endpoint
app.get('/api/ping', (req, res) => res.status(200).send('pong'));

// 1. Get all products (Public route - strictly hides Wholesale Cost Price & Margins from public customers)
app.get('/api/products', async (req, res) => {
  try {
    // Check if requester is authenticated admin
    const authHeader = req.headers.authorization;
    let isAdmin = false;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const decoded = verifyToken(authHeader.split(' ')[1]);
      if (decoded && decoded.role === 'admin') isAdmin = true;
    }

    if (productsCache && (Date.now() - lastCacheTime < CACHE_DURATION)) {
      if (isAdmin) {
        return res.json(productsCache);
      } else {
        // Strip costPrice so public customers NEVER see wholesale buying price
        const publicProducts = productsCache.map(({ costPrice, ...rest }) => rest);
        return res.json(publicProducts);
      }
    }

    const [rows] = await db.query('SELECT * FROM products');
    productsCache = rows; // Store in cache
    lastCacheTime = Date.now();

    if (isAdmin) {
      res.json(rows);
    } else {
      const publicProducts = rows.map(({ costPrice, ...rest }) => rest);
      res.json(publicProducts);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Place an Online Order (auto-generates bill)
app.post('/api/orders', async (req, res) => {
  try {
    const { customerName, phone, place, state, address, items, totalAmount, paymentMethod } = req.body;

    const cleanPhone = phone ? String(phone).replace(/\D/g, '') : '';
    if (cleanPhone.length !== 10) {
      return res.status(400).json({ error: 'Valid 10-digit mobile number is required.' });
    }

    // Duplicate Order Protection: Check if identical order from same phone within last 25 seconds
    const [existingRecent] = await db.query(
      'SELECT id, billNumber, totalAmount, originalTotal, totalSavings, orderDate FROM orders WHERE phone = ? AND totalAmount = ? AND orderDate >= NOW() - INTERVAL 25 SECOND ORDER BY id DESC LIMIT 1',
      [cleanPhone, totalAmount]
    );

    if (existingRecent.length > 0) {
      console.log(`⚠️ Prevented duplicate rapid order submission for phone: ${cleanPhone}`);
      const prev = existingRecent[0];
      const bill = { billNumber: prev.billNumber, orderId: prev.id, customerName, phone: cleanPhone, place: place || '', state: state || 'Tamil Nadu', address: address || '', items, totalAmount: prev.totalAmount, originalTotal: prev.originalTotal, savings: prev.totalSavings, orderType: 'online', orderDate: prev.orderDate };
      return res.status(200).json({ message: 'Order Placed!', bill });
    }

    const billNumber = await generateBillNumber();

    const originalTotal = items.reduce((sum, i) => sum + ((i.originalPrice || i.price) * (parseInt(i.qty, 10) || 1)), 0);
    const savings = originalTotal - totalAmount;

    const [orderResult] = await db.execute(
      'INSERT INTO orders (billNumber, customerName, phone, place, state, address, totalAmount, originalTotal, totalSavings, paymentMethod, orderType) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [billNumber, customerName, cleanPhone, place || '', state || 'Tamil Nadu', address || 'Shop', totalAmount, originalTotal, savings, paymentMethod || 'UPI', 'online']
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      const qty = parseInt(item.qty, 10) || 1;
      const subtotal = item.price * qty;
      await db.execute(
        'INSERT INTO order_items (orderId, productId, name, originalPrice, price, offer, qty, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [orderId, item.id || item._id, item.name, item.originalPrice || item.price, item.price, item.offer || 0, qty, subtotal]
      );
      // Automatically deduct inventory stock level
      await db.execute(
        'UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?',
        [qty, item.id || item._id]
      );
    }

    productsCache = null; // Invalidate cache so frontend gets updated stock

    // Return full bill data
    const bill = { billNumber, orderId, customerName, phone: cleanPhone, place: place || '', state: state || 'Tamil Nadu', address: address || '', items, totalAmount, originalTotal, savings, orderType: 'online', orderDate: new Date() };
    res.status(201).json({ message: 'Order Placed!', bill });


  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Admin: Create Walk-in Bill (shop customer)
app.post('/api/admin/walkin-order', authenticateAdmin, async (req, res) => {
  try {
    const { customerName, phone, place, state, address, items, totalAmount, paymentMethod, taxInvoiceNo, transportInfo } = req.body;

    const billNumber = await generateBillNumber();
    const originalTotal = items.reduce((sum, i) => sum + ((i.originalPrice || i.price) * (parseInt(i.qty, 10) || 1)), 0);
    const savings = originalTotal - totalAmount;

    const [orderResult] = await db.execute(
      'INSERT INTO orders (billNumber, customerName, phone, place, state, address, totalAmount, originalTotal, totalSavings, paymentMethod, orderType, paymentStatus, taxInvoiceNo, transportInfo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [billNumber, customerName || 'Walk-in Customer', phone || '', place || '', state || 'Tamil Nadu', address || 'Shop', totalAmount, originalTotal, savings, paymentMethod || 'Cash', 'walkin', 'Paid', taxInvoiceNo || null, transportInfo || '']
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      const qty = parseInt(item.qty, 10) || 1;
      const subtotal = item.price * qty;
      await db.execute(
        'INSERT INTO order_items (orderId, productId, name, originalPrice, price, offer, qty, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [orderId, item.id || item._id, item.name, item.originalPrice || item.price, item.price, item.offer || 0, qty, subtotal]
      );
      await db.execute(
        'UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?',
        [qty, item.id || item._id]
      );
    }

    productsCache = null; // Invalidate cache

    const bill = { billNumber, orderId, customerName: customerName || 'Walk-in Customer', phone, place: place || '', state: state || 'Tamil Nadu', address, items, totalAmount, originalTotal, savings, orderType: 'walkin', orderDate: new Date(), paymentMethod: paymentMethod || 'Cash', taxInvoiceNo: taxInvoiceNo || null, transportInfo: transportInfo || '' };
    res.status(201).json({ message: 'Walk-in Bill Created!', bill });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3b. Admin: Update Tax Invoice Number & Transport details for an existing order
app.patch('/api/admin/orders/:id/invoice', authenticateAdmin, async (req, res) => {
  try {
    const { taxInvoiceNo, transportInfo, place, state, address } = req.body;
    await db.execute(
      'UPDATE orders SET taxInvoiceNo = ?, transportInfo = COALESCE(?, transportInfo), place = COALESCE(?, place), state = COALESCE(?, state), address = COALESCE(?, address) WHERE id = ?',
      [taxInvoiceNo || null, transportInfo, place, state, address, req.params.id]
    );
    res.json({ message: 'Tax Invoice details updated successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Get Bill by billNumber or orderId (Public route - hides internal paidAmount and costPrice)
app.get('/api/bill/:billNumber', async (req, res) => {
  try {
    const term = req.params.billNumber.trim();
    let [orders] = await db.query('SELECT * FROM orders WHERE billNumber = ? OR id = ?', [term, term]);
    if (!orders.length) {
      [orders] = await db.query('SELECT * FROM orders WHERE billNumber LIKE ?', [`%${term}`]);
    }
    if (!orders.length) return res.status(404).json({ error: 'Bill not found' });

    const order = orders[0];
    const [items] = await db.query('SELECT * FROM order_items WHERE orderId = ?', [order.id]);

    // Strip internal admin fields so customers never see wholesale buying price or admin collection tracking
    const { paidAmount, ...publicOrder } = order;
    const publicItems = items.map(({ costPrice, ...itRest }) => itRest);

    res.json({ ...publicOrder, items: publicItems });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Admin: Login
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const SECRET_PASS = process.env.ADMIN_PASSWORD || 'durga7604';
  if (password === SECRET_PASS) {
    const token = generateToken({ role: 'admin', exp: Date.now() + 24 * 60 * 60 * 1000 });
    res.json({ success: true, token });
  } else {
    res.status(401).json({ success: false, message: 'Invalid Passkey' });
  }
});

// 6. Admin: Get all orders with cost & profit calculations
app.get('/api/admin/orders', authenticateAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders ORDER BY orderDate DESC');
    const [prodRows] = await db.query('SELECT id, name, costPrice, price FROM products');
    const costMap = {};
    for (const p of prodRows) {
      if (p.name) costMap[p.name.trim().toLowerCase()] = parseFloat(p.costPrice) || 0;
      if (p.id) costMap[`id_${p.id}`] = parseFloat(p.costPrice) || 0;
    }

    // Attach items to each order & calculate profit
    for (const order of rows) {
      const [items] = await db.query('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
      let itemsCost = 0;
      for (const item of items) {
        let cp = parseFloat(item.costPrice) || 0;
        if (!cp && item.name) {
          cp = costMap[item.name.trim().toLowerCase()] || costMap[`id_${item.productId}`] || 0;
        }
        item.costPrice = cp;
        const qty = parseInt(item.qty, 10) || 1;
        itemsCost += (cp * qty);
      }
      order.items = items;
      order.itemsCost = itemsCost;

      // Freebies / Complimentary gift crackers processing
      let freebiesList = [];
      let freebiesCost = 0;
      if (order.freebies) {
        try {
          freebiesList = typeof order.freebies === 'string' ? JSON.parse(order.freebies) : order.freebies;
          if (Array.isArray(freebiesList)) {
            for (const f of freebiesList) {
              const fQty = parseInt(f.qty, 10) || 1;
              let fCp = parseFloat(f.cp);
              if (isNaN(fCp) || fCp <= 0) {
                fCp = costMap[f.name ? f.name.trim().toLowerCase() : ''] || (f.productId ? costMap[`id_${f.productId}`] : 0) || 0;
                f.cp = fCp;
              }
              freebiesCost += (fCp * fQty);
            }
          }
        } catch (err) {
          console.error('Error parsing freebies for order', order.id, err);
        }
      }
      order.freebies = freebiesList;
      order.freebiesCost = freebiesCost;
      order.totalCost = itemsCost + freebiesCost;
      order.totalProfit = Math.max(0, (parseFloat(order.totalAmount) || 0) - order.totalCost);
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7c. Admin: Update individual product cost price (wholesale buy rate)
app.patch('/api/admin/products/:id/cost-price', authenticateAdmin, async (req, res) => {
  try {
    const { costPrice } = req.body;
    await db.execute('UPDATE products SET costPrice = ? WHERE id = ?', [parseFloat(costPrice) || 0, req.params.id]);
    productsCache = null;
    res.json({ success: true, message: 'Cost price updated successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7d. Admin: Bulk update product cost prices
app.post('/api/admin/products/bulk-cost-price', authenticateAdmin, async (req, res) => {
  try {
    const { updates } = req.body;
    if (Array.isArray(updates)) {
      for (const u of updates) {
        if (u.id) {
          await db.execute('UPDATE products SET costPrice = ? WHERE id = ?', [parseFloat(u.costPrice) || 0, u.id]);
        }
      }
    }
    productsCache = null;
    res.json({ success: true, message: 'Bulk cost prices updated successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Admin: Update order status / delivery note / paid amount
app.patch('/api/admin/orders/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { paymentStatus, orderStatus, deliveryNote, paidAmount } = req.body;
    const updates = [];
    const params = [];
    if (paymentStatus !== undefined) { updates.push('paymentStatus = ?'); params.push(paymentStatus); }
    if (orderStatus !== undefined) { updates.push('orderStatus = ?'); params.push(orderStatus); }
    if (deliveryNote !== undefined) { updates.push('deliveryNote = ?'); params.push(deliveryNote); }
    if (paidAmount !== undefined) {
      const pVal = (paidAmount === null || paidAmount === '') ? null : parseFloat(paidAmount);
      updates.push('paidAmount = ?');
      params.push(pVal);
    }
    if (updates.length === 0) return res.status(400).json({ error: 'Nothing to update' });
    params.push(req.params.id);
    await db.execute(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Order updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7e. Admin: Update / Edit / Delete actual paid amount for a bill
app.patch('/api/admin/orders/:id/paid-amount', authenticateAdmin, async (req, res) => {
  try {
    const { paidAmount } = req.body;
    const val = (paidAmount === null || paidAmount === '' || paidAmount === undefined) ? null : parseFloat(paidAmount);
    await db.execute('UPDATE orders SET paidAmount = ? WHERE id = ?', [val, req.params.id]);
    res.json({ success: true, message: 'Paid amount updated successfully!', paidAmount: val });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7f. Admin: Update / Set Freebies / Complimentary gift crackers for an order
app.patch('/api/admin/orders/:id/freebies', authenticateAdmin, async (req, res) => {
  try {
    const { freebies } = req.body;
    let freebiesJson = null;
    if (freebies) {
      if (typeof freebies === 'string') {
        freebiesJson = freebies;
      } else if (Array.isArray(freebies)) {
        freebiesJson = JSON.stringify(freebies);
      }
    }
    await db.execute('UPDATE orders SET freebies = ? WHERE id = ?', [freebiesJson, req.params.id]);
    res.json({ success: true, message: 'Freebies updated successfully!', freebies: freebiesJson });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7b. Admin: Delete order & restore stock
app.delete('/api/admin/orders/:id', authenticateAdmin, async (req, res) => {
  try {
    const orderId = req.params.id;
    // Restore product stock levels for deleted order items
    const [items] = await db.query('SELECT productId, qty FROM order_items WHERE orderId = ?', [orderId]);
    for (const item of items) {
      if (item.productId) {
        await db.execute('UPDATE products SET stock = stock + ? WHERE id = ?', [item.qty, item.productId]);
      }
    }
    await db.execute('DELETE FROM order_items WHERE orderId = ?', [orderId]);
    await db.execute('DELETE FROM orders WHERE id = ?', [orderId]);
    productsCache = null; // Clear cache
    res.json({ message: 'Order deleted and stock restored successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8. Admin: Add single product
app.post('/api/admin/add-product', authenticateAdmin, async (req, res) => {
  try {
    const { name, category, price, offer, image, stock } = req.body;
    const fixedPrice = parseFloat(price || 0);
    const offerPercent = parseInt(offer || 0);
    const fakeMRP = (offerPercent > 0 && offerPercent < 100) ? Math.round(fixedPrice / (1 - (offerPercent / 100))) : fixedPrice;

    await db.execute(
      'INSERT INTO products (name, category, price, originalPrice, offer, image, stock) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, category, fixedPrice, fakeMRP, offerPercent, image || '', stock || 100]
    );
    productsCache = null; // Clear cache
    res.json({ message: 'Product added successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8b. Admin: Update single product details (Stock / Price / Offer / Name)
app.patch('/api/admin/products/:id', authenticateAdmin, async (req, res) => {
  try {
    const { name, category, price, offer, stock } = req.body;
    const updates = [];
    const params = [];

    if (name !== undefined) { updates.push('name = ?'); params.push(name); }
    if (category !== undefined) { updates.push('category = ?'); params.push(category); }
    if (stock !== undefined) { updates.push('stock = ?'); params.push(stock); }

    if (price !== undefined || offer !== undefined) {
      const [prod] = await db.query('SELECT price, offer FROM products WHERE id = ?', [req.params.id]);
      const currentPrice = price !== undefined ? parseFloat(price) : parseFloat(prod[0]?.price || 0);
      const currentOffer = offer !== undefined ? parseInt(offer) : parseInt(prod[0]?.offer || 0);
      const fakeMRP = (currentOffer > 0 && currentOffer < 100) ? Math.round(currentPrice / (1 - (currentOffer / 100))) : currentPrice;

      updates.push('price = ?'); params.push(currentPrice);
      updates.push('offer = ?'); params.push(currentOffer);
      updates.push('originalPrice = ?'); params.push(fakeMRP);
    }

    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);

    await db.execute(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`, params);
    productsCache = null; // Clear cache
    res.json({ message: 'Product updated successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 9. Admin: Upload CSV (Bulk Add/Update with Smart Deduplication & Upsert)
app.post('/api/admin/upload-csv', authenticateAdmin, uploadLocal.single('file'), async (req, res) => {
  const filePath = req.file?.path;
  if (!filePath) return res.status(400).json({ error: "No CSV file uploaded." });

  const rows = [];
  let errorMsg = null;

  fs.createReadStream(filePath)
    .pipe(csvParser())
    .on('data', (data) => {
      const keys = Object.keys(data);
      const findKey = (str) => keys.find(k => k.toLowerCase().replace(/[^a-z0-9]/g, '') === str.toLowerCase().replace(/[^a-z0-9]/g, ''));

      const rawName = data[findKey('name')];
      if (!rawName) return;

      const name = String(rawName).trim().replace(/\s+/g, ' ');
      if (!name) return;

      try {
        const fixedPrice = parseFloat(data[findKey('price')] || data[findKey('realRate')] || data[findKey('sellingPrice')] || data[findKey('mrp')] || 0);
        const offer = parseInt(data[findKey('offer')] || data[findKey('discount')] || 0, 10);
        const rawMRP = parseFloat(data[findKey('originalPrice')] || data[findKey('mrp')] || 0);
        const fakeMRP = rawMRP > fixedPrice ? rawMRP : (offer > 0 && offer < 100 ? Math.round(fixedPrice / (1 - (offer / 100))) : fixedPrice);
        const category = (data[findKey('category')] || 'General').trim();
        const image = (data[findKey('image')] || '').trim();
        const stock = parseInt(data[findKey('stock')] || 100, 10);
        const costPrice = parseFloat(data[findKey('costPrice')] || data[findKey('cp')] || data[findKey('buyRate')] || 0);

        rows.push({ name, category, fixedPrice, fakeMRP, offer, image, stock, costPrice });
      } catch (err) {
        errorMsg = `Error in row for product "${name}". Check prices.`;
      }
    })
    .on('end', async () => {
      try {
        if (errorMsg) {
          try { fs.unlinkSync(filePath); } catch (e) { }
          return res.status(400).json({ error: errorMsg });
        }
        if (rows.length === 0) {
          try { fs.unlinkSync(filePath); } catch (e) { }
          return res.status(400).json({ error: "No valid product names found in CSV." });
        }

        console.log(`Processing CSV Master Sync for ${rows.length} rows...`);
        const [existingRows] = await db.query('SELECT id, name, image, costPrice FROM products');
        const existingMap = new Map();
        for (const p of existingRows) {
          if (p.name) existingMap.set(p.name.trim().toLowerCase().replace(/\s+/g, ' '), p);
        }

        let updatedCount = 0;
        let addedCount = 0;

        for (const item of rows) {
          const key = item.name.toLowerCase();
          if (existingMap.has(key)) {
            const ex = existingMap.get(key);
            // Update existing product without creating duplicate
            const finalImage = item.image || ex.image || '';
            const finalCost = item.costPrice > 0 ? item.costPrice : (ex.costPrice || 0);

            await db.execute(
              'UPDATE products SET category = ?, price = ?, originalPrice = ?, offer = ?, stock = ?, image = ?, costPrice = ? WHERE id = ?',
              [item.category, item.fixedPrice, item.fakeMRP, item.offer, item.stock, finalImage, finalCost, ex.id]
            );
            updatedCount++;
          } else {
            // Add new product
            const [insertResult] = await db.execute(
              'INSERT INTO products (name, category, price, originalPrice, offer, image, stock, costPrice) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
              [item.name, item.category, item.fixedPrice, item.fakeMRP, item.offer, item.image, item.stock, item.costPrice || 0]
            );
            existingMap.set(key, { id: insertResult.insertId, name: item.name, image: item.image, costPrice: item.costPrice });
            addedCount++;
          }
        }

        productsCache = null; // Clear cache
        try { fs.unlinkSync(filePath); } catch (e) { }

        res.json({
          message: `Master Sync Complete! Updated ${updatedCount} existing crackers, Added ${addedCount} new crackers. Zero duplicates!`,
          count: rows.length,
          updatedCount,
          addedCount
        });
      } catch (err) {
        console.error("DB CSV Error:", err);
        try { fs.unlinkSync(filePath); } catch (e) { }
        res.status(500).json({ error: `Database Error: ${err.message}` });
      }
    });
});

// 9b. Admin: Export Master Catalog CSV (for Excel editing with current prices & IDs)
app.get('/api/admin/export-csv', authenticateAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, category, price, originalPrice, offer, stock, costPrice FROM products ORDER BY category, id');
    const headers = ['ID', 'Product Name', 'Category', 'Selling Price (Rs)', 'MRP (Rs)', 'Discount %', 'Stock Qty', 'Wholesale Cost Price (CP)'];
    const csvLines = [headers.join(',')];
    for (const r of rows) {
      const line = [
        r.id,
        `"${String(r.name).replace(/"/g, '""')}"`,
        `"${String(r.category || '').replace(/"/g, '""')}"`,
        r.price || 0,
        r.originalPrice || 0,
        r.offer || 0,
        r.stock ?? 100,
        r.costPrice || 0
      ];
      csvLines.push(line.join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=Durga_Agencies_Price_List_2026.csv`);
    res.send("\uFEFF" + csvLines.join('\r\n'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 9c. Admin: Get Customer Leads & Contacts (Aggregated by Unique Phone/Customer)
app.get('/api/admin/customers', authenticateAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders ORDER BY orderDate DESC');
    const customerMap = new Map();
    for (const o of rows) {
      const phone = (o.phone || '').trim().replace(/\D/g, '');
      const key = phone.length === 10 ? phone : (o.customerName || `order_${o.id}`).trim().toLowerCase();

      if (!customerMap.has(key)) {
        customerMap.set(key, {
          id: key,
          name: o.customerName || 'Customer',
          phone: phone,
          place: o.place || '',
          state: o.state || 'Tamil Nadu',
          address: o.address || '',
          totalOrders: 1,
          totalSpent: parseFloat(o.totalAmount || 0),
          lastOrderDate: o.orderDate,
          lastBillNo: o.billNumber || '',
          orderTypes: [o.orderType || 'online']
        });
      } else {
        const c = customerMap.get(key);
        c.totalOrders += 1;
        c.totalSpent += parseFloat(o.totalAmount || 0);
        if (!c.orderTypes.includes(o.orderType || 'online')) c.orderTypes.push(o.orderType || 'online');
        if (!c.place && o.place) c.place = o.place;
        if (!c.address && o.address) c.address = o.address;
        if (new Date(o.orderDate) > new Date(c.lastOrderDate)) {
          c.lastOrderDate = o.orderDate;
          c.lastBillNo = o.billNumber || c.lastBillNo;
        }
      }
    }
    res.json(Array.from(customerMap.values()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 9d. Admin: Export Customer Directory to CSV (for Next Year Diwali Marketing & WhatsApp)
app.get('/api/admin/export-customers', authenticateAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders ORDER BY orderDate DESC');
    const customerMap = new Map();
    for (const o of rows) {
      const phone = (o.phone || '').trim().replace(/\D/g, '');
      const key = phone.length === 10 ? phone : (o.customerName || `order_${o.id}`).trim().toLowerCase();

      if (!customerMap.has(key)) {
        customerMap.set(key, {
          name: o.customerName || 'Customer',
          phone: phone,
          place: o.place || '',
          state: o.state || 'Tamil Nadu',
          address: o.address || '',
          totalOrders: 1,
          totalSpent: parseFloat(o.totalAmount || 0),
          lastOrderDate: o.orderDate,
          lastBillNo: o.billNumber || '',
          orderTypes: new Set([o.orderType || 'online'])
        });
      } else {
        const c = customerMap.get(key);
        c.totalOrders += 1;
        c.totalSpent += parseFloat(o.totalAmount || 0);
        c.orderTypes.add(o.orderType || 'online');
        if (!c.place && o.place) c.place = o.place;
        if (!c.address && o.address) c.address = o.address;
        if (new Date(o.orderDate) > new Date(c.lastOrderDate)) {
          c.lastOrderDate = o.orderDate;
          c.lastBillNo = o.billNumber || c.lastBillNo;
        }
      }
    }

    const headers = [
      'Customer Name',
      'Mobile Number (WhatsApp)',
      'Town / City',
      'State',
      'Delivery Address',
      'Total Orders Placed',
      'Total Amount Spent (Rs)',
      'Last Order Date',
      'Last Bill Number',
      'Channel'
    ];

    const csvLines = [headers.join(',')];
    for (const c of customerMap.values()) {
      const line = [
        `"${String(c.name).replace(/"/g, '""')}"`,
        `"${c.phone}"`,
        `"${String(c.place).replace(/"/g, '""')}"`,
        `"${String(c.state).replace(/"/g, '""')}"`,
        `"${String(c.address).replace(/"/g, '""')}"`,
        c.totalOrders,
        Math.round(c.totalSpent),
        c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString('en-IN') : '',
        `"${c.lastBillNo}"`,
        `"${Array.from(c.orderTypes).join(', ')}"`
      ];
      csvLines.push(line.join(','));
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=Durga_Agencies_Customer_Contacts_${new Date().toISOString().slice(0, 10)}.csv`);
    res.send("\uFEFF" + csvLines.join('\r\n'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 10. Admin: Bulk Link Images (Magic Photo Match)
app.post('/api/admin/bulk-link-images', authenticateAdmin, uploadCloudinary.array('images', 200), async (req, res) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) return res.status(400).json({ error: "No images selected" });

    let updatedCount = 0;
    for (const file of files) {
      const fileName = file.originalname;
      const lastDotIndex = fileName.lastIndexOf('.');
      const productName = (lastDotIndex !== -1 ? fileName.substring(0, lastDotIndex) : fileName).trim(); // Correctly handles names like 'TWINKLING STAR(1.5 saatai).jpg'

      const imageUrl = file.path; // Cloudinary automatically puts the secure URL here

      const [result] = await db.query(
        "UPDATE products SET image = ? WHERE name LIKE ?",
        [imageUrl, productName]
      );
      if (result.affectedRows > 0) updatedCount++;
    }

    productsCache = null; // Clear cache
    res.json({ message: `Magic Match Complete! Linked ${updatedCount} products to Cloudinary.`, count: updatedCount });
  } catch (err) {
    console.error("Bulk Photo Link Error:", err);
    res.status(500).json({ error: "Internal error during magic link." });
  }
});

// --- SESSION ROUTES ---

// Check if online ordering is currently open
app.get('/api/session/status', async (req, res) => {
  try {
    const now = new Date();
    const [rows] = await db.query(
      `SELECT * FROM order_sessions 
       WHERE isActive = 1 
         AND startDate <= ? 
         AND endDate >= ?
       ORDER BY startDate DESC LIMIT 1`,
      [now, now]
    );
    if (rows.length > 0) {
      res.json({ isOpen: true, session: rows[0] });
    } else {
      // Check if no sessions exist at all → open by default (demo mode)
      const [allSessions] = await db.query('SELECT COUNT(*) as count FROM order_sessions');
      if (allSessions[0].count === 0) {
        res.json({ isOpen: true, session: null });
      } else {
        // Find next upcoming session
        const [next] = await db.query(
          `SELECT * FROM order_sessions WHERE isActive = 1 AND startDate > ? ORDER BY startDate ASC LIMIT 1`,
          [now]
        );
        res.json({ isOpen: false, nextSession: next[0] || null });
      }
    }
  } catch (err) {
    res.json({ isOpen: true, session: null }); // fail-open
  }
});

// Get all sessions (admin)
app.get('/api/admin/sessions', authenticateAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM order_sessions ORDER BY startDate DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new session (admin)
app.post('/api/admin/sessions', authenticateAdmin, async (req, res) => {
  try {
    const { label, startDate, endDate } = req.body;
    await db.execute(
      'INSERT INTO order_sessions (label, startDate, endDate) VALUES (?, ?, ?)',
      [label, startDate, endDate]
    );
    res.json({ message: 'Session created!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle session active/inactive (admin)
app.patch('/api/admin/sessions/:id', authenticateAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    await db.execute('UPDATE order_sessions SET isActive = ? WHERE id = ?', [isActive, req.params.id]);
    res.json({ message: 'Updated!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete session (admin)
app.delete('/api/admin/sessions/:id', authenticateAdmin, async (req, res) => {
  try {
    await db.execute('DELETE FROM order_sessions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete product (admin)
app.delete('/api/admin/products/:id', authenticateAdmin, async (req, res) => {
  try {
    await db.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    productsCache = null; // Clear cache
    res.json({ message: 'Product deleted successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete order (admin)
app.delete('/api/admin/orders/:id', authenticateAdmin, async (req, res) => {
  try {
    await db.execute('DELETE FROM order_items WHERE orderId = ?', [req.params.id]);
    await db.execute('DELETE FROM orders WHERE id = ?', [req.params.id]);
    res.json({ message: 'Order deleted successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- SETTINGS ROUTES ---

// Get all settings
app.get('/api/settings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM settings');
    const settingsMap = {};
    rows.forEach(row => {
      settingsMap[row.key] = row.value;
    });
    // Add default fallbacks if database misses some rows
    const fallbacks = {
      promo_title: 'FESTIVE DHAMAKA OFFERS!',
      promo_subtitle: 'UP TO 80% OFF ON SELECTED ITEMS',
      free_shipping_threshold: '999',
      global_discount_percent: '0',
      shipping_cost: '100',
      offer_ticker_active: 'false',
      offer_ticker_text: '',
      offer_ticker_bg: 'gold',
      offer_ticker_speed: '25'
    };
    res.json({ ...fallbacks, ...settingsMap });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update settings (admin)
app.post('/api/admin/settings', authenticateAdmin, async (req, res) => {
  try {
    const settings = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await db.execute(
        'INSERT INTO settings (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = ?',
        [key, String(value), String(value)]
      );
    }
    res.json({ message: 'Settings updated successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

