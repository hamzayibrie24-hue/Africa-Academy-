import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const SUBJECTS = ['aqeedah', 'fiqh', 'tafsir', 'hadith', 'seerah', 'arabic', 'tarbiyah'];

/** Profile fields collected by the 5-step registration (added after the first release). */
const PROFILE_COLUMNS = {
  first_name: 'TEXT', middle_name: 'TEXT', last_name: 'TEXT', nationality: 'TEXT', city: 'TEXT',
  native_language: 'TEXT', birth_date: 'TEXT', marital_status: 'TEXT', edu_level: 'TEXT',
  specialty: 'TEXT', job_title: 'TEXT', graduation_year: 'INTEGER', phone: 'TEXT', sms_consent: 'INTEGER DEFAULT 0',
};

export function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,            -- stored lower-case
      password_hash TEXT NOT NULL,
      country TEXT NOT NULL,                 -- ISO 3166-1 alpha-2
      gender TEXT NOT NULL CHECK (gender IN ('m','f')),
      study_language TEXT NOT NULL CHECK (study_language IN ('ar','am','om','en')),
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
      email_verified_at INTEGER,
      created_at INTEGER NOT NULL,
      last_login_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,           -- sha256 of the cookie value
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      user_agent TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS tokens (      -- e-mail verification and password reset
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK (kind IN ('verify','reset')),
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_tokens_user ON tokens(user_id, kind);

    CREATE TABLE IF NOT EXISTS lectures (
      subject TEXT NOT NULL,
      number INTEGER NOT NULL,
      title TEXT,
      video_url TEXT,
      audio_url TEXT,
      PRIMARY KEY (subject, number)
    );

    CREATE TABLE IF NOT EXISTS course_books (
      subject TEXT PRIMARY KEY,
      pdf_url TEXT,
      cover_url TEXT
    );

    CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      kind TEXT NOT NULL,                    -- e.g. "Weekly Assessment 1", "Final exam"
      score REAL NOT NULL,
      max_score REAL NOT NULL DEFAULT 100,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_grades_user ON grades(user_id);
  `);
  // Existing databases: add any profile column that is missing (safe to run every start).
  const have = new Set(db.prepare('PRAGMA table_info(users)').all().map((c) => c.name));
  for (const [col, type] of Object.entries(PROFILE_COLUMNS)) {
    if (!have.has(col)) db.exec(`ALTER TABLE users ADD COLUMN ${col} ${type}`);
  }
  return db;
}
