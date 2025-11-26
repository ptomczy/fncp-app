import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const dbPath = path.join(__dirname, '../../fncp.db');

// Create database directory if it doesn't exist
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('SQLite database connected successfully at:', dbPath);
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON;');

// Initialize database schema
const initSchema = () => {
  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS spendings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      heading TEXT NOT NULL,
      amount REAL NOT NULL,
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS predefined_headings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      heading TEXT NOT NULL,
      display_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, heading)
    );

    CREATE INDEX IF NOT EXISTS idx_spendings_user_id ON spendings(user_id);
    CREATE INDEX IF NOT EXISTS idx_spendings_date ON spendings(date);
    CREATE INDEX IF NOT EXISTS idx_spendings_user_date ON spendings(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_predefined_headings_user_id ON predefined_headings(user_id);
  `;

  db.exec(schema, (err) => {
    if (err) {
      console.error('Error initializing schema:', err);
    } else {
      console.log('Database schema initialized successfully');
    }
  });
};

// Initialize schema on startup
initSchema();

// Create a promisified query interface similar to pg
interface QueryResult {
  rows: any[];
  rowCount: number;
}

const query = (sql: string, params: any[] = []): Promise<QueryResult> => {
  return new Promise((resolve, reject) => {
    const isSelect = sql.trim().toUpperCase().startsWith('SELECT');
    const isReturning = sql.toUpperCase().includes('RETURNING');

    if (isSelect || isReturning) {
      db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve({
            rows: rows || [],
            rowCount: rows ? rows.length : 0
          });
        }
      });
    } else {
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          // For INSERT/UPDATE/DELETE, return lastID if available
          const result: any = {
            rows: [],
            rowCount: this.changes
          };

          if (this.lastID) {
            result.rows = [{ id: this.lastID }];
          }

          resolve(result);
        }
      });
    }
  });
};

const connect = () => {
  return Promise.resolve({
    query,
    release: () => {}
  });
};

const pool = {
  query,
  connect,
  on: (event: string, callback: Function) => {
    if (event === 'connect') {
      setTimeout(() => callback(), 100);
    }
  }
};

export default pool;
