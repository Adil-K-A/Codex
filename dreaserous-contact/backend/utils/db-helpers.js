/**
 * Shared database helpers — eliminates duplicated db.all / db.run
 * error-handling boilerplate from route handlers.
 */

/**
 * Promise wrapper around db.all().
 * @param {import('sqlite3').Database} db
 * @param {string} sql
 * @param {any[]}  params
 * @returns {Promise<any[]>}
 */
function queryAll(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

/**
 * Promise wrapper around db.run().
 * Resolves with { lastID, changes }.
 * @param {import('sqlite3').Database} db
 * @param {string} sql
 * @param {any[]}  params
 * @returns {Promise<{ lastID: number, changes: number }>}
 */
function runStatement(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

/**
 * Standard JSON error response.
 * @param {import('express').Response} res
 * @param {Error}  err
 * @param {number} statusCode
 */
function sendError(res, err, statusCode = 500) {
  res.status(statusCode).json({ error: err.message });
}

module.exports = { queryAll, runStatement, sendError };
