const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, '../../data.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

function ensureColumn(table, columnName, sqlDefinition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  const hasColumn = columns.some((column) => column.name === columnName);
  if (!hasColumn) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${columnName} ${sqlDefinition}`);
  }
}

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  credits INTEGER NOT NULL DEFAULT 10,
  plan TEXT NOT NULL DEFAULT 'free',
  stripe_customer_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS question_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  question_hash TEXT NOT NULL,
  image_path TEXT NOT NULL,
  question_text TEXT,
  answer_text TEXT NOT NULL,
  audio_url TEXT,
  from_cache INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS answer_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_hash TEXT UNIQUE NOT NULL,
  question_text TEXT,
  answer_text TEXT NOT NULL,
  audio_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent TEXT,
  amount INTEGER,
  currency TEXT,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_history_user ON question_history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_hash ON question_history(question_hash);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
`);

ensureColumn('users', 'plan', "TEXT NOT NULL DEFAULT 'free'");
ensureColumn('users', 'stripe_customer_id', 'TEXT');

module.exports = db;
