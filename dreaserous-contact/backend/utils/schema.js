/**
 * Database schema definitions — single source of truth for table DDL.
 */

const TABLE_CONTACTS = `CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);`;

const TABLE_FAQS = `CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INTEGER DEFAULT 0
);`;

function initSchema(db) {
  db.serialize(() => {
    db.run(TABLE_CONTACTS);
    db.run(TABLE_FAQS);
  });
}

module.exports = { initSchema, TABLE_CONTACTS, TABLE_FAQS };
