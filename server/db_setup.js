const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../db/database.sqlite');
// Ensure db directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

console.log('Initializing database...');

const schema = `
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS emails (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT DEFAULT 'new', -- new, replied
    received_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    reply_draft TEXT,
    reply_category TEXT,
    FOREIGN KEY(customer_id) REFERENCES customers(id)
  );
`;

db.exec(schema);

// Seed data
const customers = [
  { name: 'Alice Johnson', email: 'alice@example.com' },
  { name: 'Bob Smith', email: 'bob@example.com' },
  { name: 'Yuki Tanaka', email: 'yuki@example.com' }
];

const insertCustomer = db.prepare('INSERT OR IGNORE INTO customers (name, email) VALUES (?, ?)');
const insertEmail = db.prepare(`
  INSERT INTO emails (customer_id, subject, body, status, received_at) 
  VALUES (?, ?, ?, 'new', ?)
`);

// Check if data exists
const count = db.prepare('SELECT count(*) as count FROM customers').get();

if (count.count === 0) {
  console.log('Seeding data...');
  customers.forEach(c => insertCustomer.run(c.name, c.email));
  
  const customerIds = db.prepare('SELECT id, email FROM customers').all();
  
  const emails = [
    { email: 'alice@example.com', subject: 'Where is my order?', body: 'Hi, I ordered a week ago. Order #12345. When will it arrive?', time: '2023-10-27 10:00:00' },
    { email: 'bob@example.com', subject: 'Change appointment', body: 'Can I reschedule my appointment from Tuesday to Wednesday?', time: '2023-10-27 11:30:00' },
    { email: 'yuki@example.com', subject: 'Shipping to Japan', body: 'Do you ship to Tokyo? I want to buy the deluxe package.', time: '2023-10-28 09:15:00' }
  ];

  emails.forEach(e => {
    const customer = customerIds.find(c => c.email === e.email);
    if (customer) {
      insertEmail.run(customer.id, e.subject, e.body, e.time);
    }
  });
  console.log('Seeding complete.');
} else {
  console.log('Database already seeded.');
}

db.close();
console.log('Database initialization finished.');
