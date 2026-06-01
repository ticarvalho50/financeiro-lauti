import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "finance-saver.db");
const LEGACY_DB_PATH = path.join(DATA_DIR, "financeiro.db");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH) && fs.existsSync(LEGACY_DB_PATH)) {
    fs.renameSync(LEGACY_DB_PATH, DB_PATH);
    for (const suffix of ["-shm", "-wal"]) {
      const legacy = `${LEGACY_DB_PATH}${suffix}`;
      const next = `${DB_PATH}${suffix}`;
      if (fs.existsSync(legacy)) fs.renameSync(legacy, next);
    }
  }
}

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (!_db) {
    ensureDataDir();
    const sqlite = new Database(DB_PATH);
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
    _db = drizzle(sqlite, { schema });
    migrate(sqlite);
  }
  return _db;
}

function migrate(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'BRL',
      initial_balance REAL NOT NULL DEFAULT 0,
      color TEXT DEFAULT '#22c55e',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      income_kind TEXT,
      icon TEXT DEFAULT 'circle',
      color TEXT DEFAULT '#64748b'
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id INTEGER NOT NULL REFERENCES accounts(id),
      category_id INTEGER REFERENCES categories(id),
      transfer_to_account_id INTEGER REFERENCES accounts(id),
      date TEXT NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'BRL',
      exchange_rate REAL DEFAULT 1,
      amount_brl REAL NOT NULL,
      type TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      month TEXT NOT NULL,
      limit_brl REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      target_brl REAL NOT NULL,
      current_brl REAL NOT NULL DEFAULT 0,
      deadline TEXT,
      color TEXT DEFAULT '#3b82f6',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS brokers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      broker_id INTEGER REFERENCES brokers(id),
      type TEXT NOT NULL,
      symbol TEXT,
      name TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'BRL'
    );
    CREATE TABLE IF NOT EXISTS positions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_id INTEGER NOT NULL REFERENCES assets(id),
      quantity REAL NOT NULL,
      avg_cost REAL NOT NULL,
      current_price REAL,
      currency TEXT NOT NULL DEFAULT 'BRL',
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS investment_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_id INTEGER NOT NULL REFERENCES assets(id),
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      quantity REAL NOT NULL,
      price REAL NOT NULL,
      fees REAL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'BRL',
      exchange_rate REAL DEFAULT 1,
      amount_brl REAL NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS exchange_rates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_currency TEXT NOT NULL,
      to_currency TEXT NOT NULL DEFAULT 'BRL',
      rate REAL NOT NULL,
      date TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS imports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      status TEXT NOT NULL,
      rows_imported INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  try {
    sqlite.exec(`ALTER TABLE categories ADD COLUMN income_kind TEXT`);
  } catch {
    /* coluna já existe */
  }
  sqlite.exec(`
    UPDATE categories SET income_kind = 'salary'
    WHERE type = 'income' AND income_kind IS NULL
      AND (LOWER(name) LIKE '%salário%' OR LOWER(name) LIKE '%salario%');
  `);
}
