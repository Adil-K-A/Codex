const request = require('supertest');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

// Use a temporary in-memory-like DB file for tests so we don't mutate the real one.
const TEST_DB = path.join(__dirname, '..', 'test_database.db');

// Override the DB_FILE before requiring server.js
// We achieve isolation by deleting any leftover test DB before each suite.
beforeAll((done) => {
  // Remove stale test DB
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  done();
});

// We need to patch the DB path used by server.js.
// The simplest approach: re-require with a fresh module each time.
let app, db;

beforeAll((done) => {
  // Patch __dirname-based DB_FILE by overriding the module
  // Since server.js uses path.join(__dirname, 'database.db'), we copy
  // the approach of requiring it directly (it creates the DB on load).
  // To isolate, we temporarily rename database.db if it exists.
  const origDb = path.join(__dirname, '..', 'database.db');
  const backupDb = path.join(__dirname, '..', 'database.db.bak');

  if (fs.existsSync(origDb)) {
    fs.copyFileSync(origDb, backupDb);
  }

  // Clear require cache so we get a fresh app instance
  delete require.cache[require.resolve('../server')];
  const server = require('../server');
  app = server.app;
  db = server.db;

  // Wait for DB tables to be created
  db.serialize(() => {
    // Seed some FAQ data for tests
    db.run(
      'INSERT OR IGNORE INTO faqs (id, question, answer, display_order) VALUES (?, ?, ?, ?)',
      [1, 'What is Dreaserous?', 'A creative production studio.', 1]
    );
    db.run(
      'INSERT OR IGNORE INTO faqs (id, question, answer, display_order) VALUES (?, ?, ?, ?)',
      [2, 'How to contact support?', 'Use the contact form on this page.', 2],
      () => done()
    );
  });
});

afterAll((done) => {
  // Close the database
  db.close(() => {
    // Restore original DB if we backed it up
    const origDb = path.join(__dirname, '..', 'database.db');
    const backupDb = path.join(__dirname, '..', 'database.db.bak');
    if (fs.existsSync(backupDb)) {
      fs.copyFileSync(backupDb, origDb);
      fs.unlinkSync(backupDb);
    }
    // Clean up test artifacts
    if (fs.existsSync(TEST_DB)) {
      try { fs.unlinkSync(TEST_DB); } catch (_) {}
    }
    done();
  });
});

// ---------- Health endpoint ----------

describe('GET /api/health', () => {
  it('should return status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

// ---------- FAQs endpoint ----------

describe('GET /api/faqs', () => {
  it('should return an array of FAQs', async () => {
    const res = await request(app).get('/api/faqs');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should return FAQ objects with expected fields', async () => {
    const res = await request(app).get('/api/faqs');
    expect(res.statusCode).toBe(200);
    if (res.body.length > 0) {
      const faq = res.body[0];
      expect(faq).toHaveProperty('id');
      expect(faq).toHaveProperty('question');
      expect(faq).toHaveProperty('answer');
      expect(faq).toHaveProperty('display_order');
    }
  });

  it('should return FAQs ordered by display_order then id', async () => {
    const res = await request(app).get('/api/faqs');
    expect(res.statusCode).toBe(200);
    for (let i = 1; i < res.body.length; i++) {
      const prev = res.body[i - 1];
      const curr = res.body[i];
      const orderOk =
        prev.display_order < curr.display_order ||
        (prev.display_order === curr.display_order && prev.id <= curr.id);
      expect(orderOk).toBe(true);
    }
  });
});

// ---------- POST /api/contacts ----------

describe('POST /api/contacts', () => {
  it('should create a contact with valid data', async () => {
    const payload = {
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Hello',
      message: 'This is a test message.',
    };
    const res = await request(app).post('/api/contacts').send(payload);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('created_at');
  });

  it('should create a contact without a subject', async () => {
    const payload = {
      name: 'No Subject User',
      email: 'nosub@example.com',
      message: 'Message without subject.',
    };
    const res = await request(app).post('/api/contacts').send(payload);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should return 400 when name is missing', async () => {
    const payload = { email: 'a@b.com', message: 'hello' };
    const res = await request(app).post('/api/contacts').send(payload);
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/name/i);
  });

  it('should return 400 when email is missing', async () => {
    const payload = { name: 'Test', message: 'hello' };
    const res = await request(app).post('/api/contacts').send(payload);
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 400 when message is missing', async () => {
    const payload = { name: 'Test', email: 'a@b.com' };
    const res = await request(app).post('/api/contacts').send(payload);
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 400 when body is empty', async () => {
    const res = await request(app).post('/api/contacts').send({});
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 400 when body is missing', async () => {
    const res = await request(app)
      .post('/api/contacts')
      .set('Content-Type', 'application/json');
    expect(res.statusCode).toBe(400);
  });

  it('should store created_at as a valid ISO date', async () => {
    const payload = {
      name: 'Date Test',
      email: 'date@example.com',
      message: 'Checking date format.',
    };
    const res = await request(app).post('/api/contacts').send(payload);
    expect(res.statusCode).toBe(200);
    const d = new Date(res.body.created_at);
    expect(d.toISOString()).toBe(res.body.created_at);
  });
});

// ---------- GET /api/contacts ----------

describe('GET /api/contacts', () => {
  it('should return an array of contacts', async () => {
    const res = await request(app).get('/api/contacts');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should include previously created contacts', async () => {
    // Create a contact first
    const payload = {
      name: 'Lookup User',
      email: 'lookup@example.com',
      subject: 'Lookup',
      message: 'For retrieval test.',
    };
    await request(app).post('/api/contacts').send(payload);

    const res = await request(app).get('/api/contacts');
    expect(res.statusCode).toBe(200);
    const match = res.body.find((c) => c.email === 'lookup@example.com');
    expect(match).toBeDefined();
    expect(match.name).toBe('Lookup User');
    expect(match.subject).toBe('Lookup');
  });

  it('should return contacts with expected fields', async () => {
    const res = await request(app).get('/api/contacts');
    expect(res.statusCode).toBe(200);
    if (res.body.length > 0) {
      const c = res.body[0];
      expect(c).toHaveProperty('id');
      expect(c).toHaveProperty('name');
      expect(c).toHaveProperty('email');
      expect(c).toHaveProperty('subject');
      expect(c).toHaveProperty('message');
      expect(c).toHaveProperty('created_at');
    }
  });

  it('should return contacts ordered by created_at descending', async () => {
    const res = await request(app).get('/api/contacts');
    expect(res.statusCode).toBe(200);
    for (let i = 1; i < res.body.length; i++) {
      expect(res.body[i - 1].created_at >= res.body[i].created_at).toBe(true);
    }
  });
});
