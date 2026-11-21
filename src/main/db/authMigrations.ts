import type Database from 'better-sqlite3'

interface AuthMigration {
  version: number
  name: string
  sql: string
}

const AUTH_MIGRATIONS: AuthMigration[] = [
  {
    version: 1,
    name: 'initial_auth_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id            TEXT PRIMARY KEY,
        username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
        display_name  TEXT NOT NULL CHECK(length(trim(display_name)) > 0),
        password_hash TEXT NOT NULL,
        password_salt TEXT NOT NULL,
        db_filename   TEXT NOT NULL UNIQUE,
        created_at    TEXT NOT NULL,
        updated_at    TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS auth_session (
        id         INTEGER PRIMARY KEY CHECK (id = 1),
        user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `
  }
]

/**
 * Runs all pending auth database migrations atomically using PRAGMA user_version.
 */
export function runAuthMigrations(db: Database.Database): void {
  const currentVersion = db.pragma('user_version', { simple: true }) as number

  for (const migration of AUTH_MIGRATIONS) {
    if (migration.version <= currentVersion) {
      continue
    }

    const applyMigration = db.transaction(() => {
      db.exec(migration.sql)
      db.pragma(`user_version = ${migration.version}`)
    })

    applyMigration()
  }
}
