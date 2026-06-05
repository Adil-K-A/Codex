const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const DB_FILE = path.join(__dirname, 'database.db');

const app = express();

// Security headers
app.use(helmet());

// CORS – restrict to known origins; fall back to same-origin when not set
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:4200'];
app.use(cors({
  origin(origin, cb) {
    // allow server-to-server (no origin) or listed origins
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST'],
}));

// Body parsing with size limits
app.use(express.json({ limit: '16kb' }));

// Rate-limit the contact-form endpoint to prevent spam
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

// Initialize DB
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Could not open DB', err);
  } else {
    console.log('Connected to SQLite DB');
  }
});

// Create tables if not exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );`);
  db.run(`CREATE TABLE IF NOT EXISTS faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    display_order INTEGER DEFAULT 0
  );`);
});

// ---------------------------------------------------------------------------
// Simple token-based auth middleware for admin endpoints
// Set ADMIN_TOKEN env var in production; requests must send
//   Authorization: Bearer <token>
// ---------------------------------------------------------------------------
function requireAuth(req, res, next) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) {
    // If no token configured, block access entirely in production
    return res.status(403).json({ error: 'Admin access is not configured.' });
  }
  const header = req.headers.authorization || '';
  if (header === `Bearer ${token}`) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}

// ---------------------------------------------------------------------------
// Input helpers
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FIELD = 1000;
const MAX_MESSAGE = 5000;

function validateContact({ name, email, subject, message }) {
  if (!name || !email || !message) {
    return 'name, email and message are required';
  }
  if (typeof name !== 'string' || name.length > MAX_FIELD) {
    return 'name must be a string of at most 1000 characters';
  }
  if (typeof email !== 'string' || !EMAIL_RE.test(email) || email.length > MAX_FIELD) {
    return 'a valid email is required (max 1000 characters)';
  }
  if (subject != null && (typeof subject !== 'string' || subject.length > MAX_FIELD)) {
    return 'subject must be a string of at most 1000 characters';
  }
  if (typeof message !== 'string' || message.length > MAX_MESSAGE) {
    return 'message must be a string of at most 5000 characters';
  }
  return null;
}

// ---------------------------------------------------------------------------
// API Endpoints
// ---------------------------------------------------------------------------

// Health
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Get FAQs (public)
app.get('/api/faqs', (_req, res) => {
  db.all(
    'SELECT id, question, answer, display_order FROM faqs ORDER BY display_order ASC, id ASC',
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Internal server error' });
      res.json(rows);
    }
  );
});

// Get contacts (admin-only – now requires auth)
app.get('/api/contacts', requireAuth, (_req, res) => {
  db.all(
    'SELECT id, name, email, subject, message, created_at FROM contacts ORDER BY created_at DESC',
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Internal server error' });
      res.json(rows);
    }
  );
});

// Post contact (public, rate-limited, validated)
app.post('/api/contacts', contactLimiter, (req, res) => {
  const { name, email, subject, message } = req.body || {};
  const validationError = validateContact({ name, email, subject, message });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }
  const created_at = new Date().toISOString();
  const stmt = db.prepare(
    'INSERT INTO contacts (name, email, subject, message, created_at) VALUES (?,?,?,?,?)'
  );
  stmt.run(name, email.trim(), (subject || '').trim(), message, created_at, function (err) {
    if (err) return res.status(500).json({ error: 'Internal server error' });
    res.json({ success: true, id: this.lastID, created_at });
  });
});

// Serve static frontend (optional)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
