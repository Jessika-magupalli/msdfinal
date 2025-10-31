require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db, init } = require('./db');

init();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

// helper to generate token
function generateToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
}

// auth middleware
function authMiddleware(req, res, next) {
  const auth = req.header('authorization');
  if (!auth) return res.status(401).json({ error: 'Missing Authorization header' });
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'Bad Authorization format' });
  const token = parts[1];
  try {
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Register
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password required' });
  const hash = await bcrypt.hash(password, 10);
  db.run('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, hash], function(err) {
    if (err) return res.status(400).json({ error: 'User exists or invalid' });
    const user = { id: this.lastID, username };
    const token = generateToken(user);
    res.json({ token, user });
  });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password required' });
  db.get('SELECT id, username, password_hash FROM users WHERE username = ?', [username], async (err, row) => {
    if (err || !row) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, row.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const user = { id: row.id, username: row.username };
    const token = generateToken(user);
    res.json({ token, user });
  });
});

// Products - public
app.get('/api/products', (req, res) => {
  db.all('SELECT id, name, price, stock FROM products', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

// Add product (protected) - simple admin protection via a special username 'admin'
app.post('/api/products', authMiddleware, (req, res) => {
  // Only allow admin user to add products (demo)
  if (req.user.username !== 'admin') return res.status(403).json({ error: 'Only admin may add products' });
  const { name, price, stock } = req.body;
  db.run('INSERT INTO products (name, price, stock) VALUES (?, ?, ?)', [name, price, stock], function(err) {
    if (err) return res.status(500).json({ error: 'DB error' });
    db.get('SELECT id, name, price, stock FROM products WHERE id = ?', [this.lastID], (e,row) => {
      res.status(201).json(row);
    });
  });
});

// Cart endpoints (per-user)
app.get('/api/cart', authMiddleware, (req, res) => {
  const uid = req.user.id;
  db.all(`SELECT ci.id, ci.product_id as productId, ci.qty, p.name, p.price 
          FROM cart_items ci JOIN products p ON p.id = ci.product_id
          WHERE ci.user_id = ?`, [uid], (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ items: rows.map(r => ({ productId: r.productId, qty: r.qty, name: r.name, price: r.price })) });
  });
});

app.post('/api/cart', authMiddleware, (req, res) => {
  const uid = req.user.id;
  const { productId, qty } = req.body;
  if (!productId || !qty || qty < 1) return res.status(400).json({ error: 'Invalid productId or qty' });
  // check stock
  db.get('SELECT stock FROM products WHERE id = ?', [productId], (err, row) => {
    if (err || !row) return res.status(404).json({ error: 'Product not found' });
    if (row.stock < qty) return res.status(400).json({ error: 'Not enough stock' });
    // decrease stock and upsert cart item
    db.run('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, productId], function(err2) {
      if (err2) return res.status(500).json({ error: 'DB error' });
      db.get('SELECT id, qty FROM cart_items WHERE user_id = ? AND product_id = ?', [uid, productId], (e, existing) => {
        if (existing) {
          db.run('UPDATE cart_items SET qty = qty + ? WHERE id = ?', [qty, existing.id], function(updErr) {
            if (updErr) return res.status(500).json({ error: 'DB error' });
            return app._router.handle(req, res, () => {}); // fallback
          });
        } else {
          db.run('INSERT INTO cart_items (user_id, product_id, qty) VALUES (?, ?, ?)', [uid, productId, qty], function(insErr) {
            if (insErr) return res.status(500).json({ error: 'DB error' });
            // return cart
            db.all(`SELECT ci.product_id as productId, ci.qty, p.name, p.price 
                    FROM cart_items ci JOIN products p ON p.id = ci.product_id
                    WHERE ci.user_id = ?`, [uid], (err3, rows3) => {
              if (err3) return res.status(500).json({ error: 'DB error' });
              res.json({ items: rows3.map(r => ({ productId: r.productId, qty: r.qty, name: r.name, price: r.price })) });
            });
          });
        }
      });
    });
  });
});

// Clear cart
app.delete('/api/cart', authMiddleware, (req, res) => {
  const uid = req.user.id;
  // return stock
  db.all('SELECT product_id, qty FROM cart_items WHERE user_id = ?', [uid], (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    const tasks = rows.map(r => {
      return new Promise((resolve, reject) => {
        db.run('UPDATE products SET stock = stock + ? WHERE id = ?', [r.qty, r.product_id], err2 => resolve());
      });
    });
    Promise.all(tasks).then(() => {
      db.run('DELETE FROM cart_items WHERE user_id = ?', [uid], err3 => {
        if (err3) return res.status(500).json({ error: 'DB error' });
        res.json({ items: [] });
      });
    });
  });
});

app.listen(PORT, () => console.log(`Server started on http://localhost:${PORT}`));
