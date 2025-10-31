const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'data.sqlite3');
const db = new sqlite3.Database(dbPath);

function init() {
  db.serialize(() => {
    db.run(`PRAGMA foreign_keys = ON;`);
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password_hash TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      price REAL,
      stock INTEGER
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      product_id INTEGER,
      qty INTEGER,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    )`);
    // seed products if empty
    db.get('SELECT COUNT(*) as c FROM products', (err,row) => {
      if(!err && row.c === 0) {
        const stmt = db.prepare('INSERT INTO products (name, price, stock) VALUES (?, ?, ?)');
        stmt.run('Blue T-Shirt', 19.99, 12);
        stmt.run('Running Sneakers', 59.99, 6);
        stmt.run('Coffee Mug', 9.50, 30);
        stmt.finalize();
      }
    });
  });
}

module.exports = { db, init };
