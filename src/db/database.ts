import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from '../config';

let db: Database.Database;

export function initDatabase(): Database.Database {
  const dbPath = config.database.path;
  const dbDir = path.dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS hauntings (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      target_user   TEXT NOT NULL,
      invoker_user  TEXT NOT NULL,
      pr_url        TEXT NOT NULL,
      pr_owner      TEXT NOT NULL,
      pr_repo       TEXT NOT NULL,
      pr_number     INTEGER NOT NULL,
      channel_id    TEXT NOT NULL,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      resolved_at   TEXT,
      resolved_by   TEXT
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_haunting
      ON hauntings (target_user, pr_url) WHERE resolved_at IS NULL;

    CREATE INDEX IF NOT EXISTS idx_hauntings_active_target
      ON hauntings (target_user) WHERE resolved_at IS NULL;

    CREATE TABLE IF NOT EXISTS rate_limits (
      haunting_id   INTEGER NOT NULL,
      channel_id    TEXT NOT NULL,
      last_reply_at TEXT NOT NULL,
      PRIMARY KEY (haunting_id, channel_id),
      FOREIGN KEY (haunting_id) REFERENCES hauntings(id)
    );

    CREATE TABLE IF NOT EXISTS tarot_draws (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      haunting_id INTEGER NOT NULL,
      card_name   TEXT NOT NULL,
      drawn_at    TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (haunting_id) REFERENCES hauntings(id),
      UNIQUE(haunting_id, card_name)
    );

    CREATE TABLE IF NOT EXISTS user_collection (
      user_id       TEXT NOT NULL,
      card_name     TEXT NOT NULL,
      first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
      times_drawn   INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY (user_id, card_name)
    );
  `);

  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
  }
}
