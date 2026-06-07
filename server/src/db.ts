import initSqlJs, { type Database as SqlJsDatabase } from 'sql.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'tasks.db');

let db: SqlJsDatabase;

// Prepare row for JSON response — convert snake_case DB columns to camelCase
export function normalizeRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    title: row.title,
    priority: row.priority,
    project: row.project,
    status: row.status,
    order: row.order,
    dueDate: row.due_date,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}

export function getDb(): SqlJsDatabase {
  if (!db) throw new Error('Database not initialized. Call initDb() first.');
  return db;
}

export async function initDb(): Promise<void> {
  const SQL = await initSqlJs();

  // Load existing or create new
  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('high', 'medium', 'low')),
      project TEXT NOT NULL DEFAULT '日常',
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'doing', 'done')),
      "order" INTEGER NOT NULL DEFAULT 0,
      due_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT
    )
  `);

  db.run('CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)');
  db.run('CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project)');
  db.run('CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at)');

  // Save initial DB file
  saveDb();
}

export function saveDb(): void {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(DB_PATH, buffer);
}

// Helper: run a SELECT and return all rows as objects
export function queryAll(sql: string, params: Record<string, unknown> = {}): Record<string, unknown>[] {
  const stmt = getDb().prepare(sql);
  stmt.bind(params as Record<string, string | number | null>);
  const rows: Record<string, unknown>[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Helper: run a SELECT and return first row
export function queryOne(sql: string, params: Record<string, unknown> = {}): Record<string, unknown> | undefined {
  const rows = queryAll(sql, params);
  return rows[0];
}

// Helper: execute an INSERT/UPDATE/DELETE and save
export function execute(sql: string, params: Record<string, unknown> = {}): void {
  getDb().run(sql, params as Record<string, string | number | null>);
  saveDb();
}
