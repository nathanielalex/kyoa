import Database from 'better-sqlite3'
import { app } from 'electron'
import { mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { runMigrations } from './migrations'

let dbInstance: Database.Database | null = null

/**
 * Opens (or switches to) a specific user's habit SQLite database, sets pragmas,
 * and runs any pending schema migrations.
 */
export function openUserDatabase(dbPath: string): Database.Database {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }

  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true })
  }

  const db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.pragma('busy_timeout = 5000')

  runMigrations(db)

  dbInstance = db
  return db
}

/**
 * Initializes the SQLite connection, sets pragmas, and runs pending migrations.
 * Pass `:memory:` or a custom file path in tests.
 */
export function initDatabase(dbPath?: string): Database.Database {
  if (dbInstance) {
    return dbInstance
  }

  const resolvedPath = dbPath ?? join(app.getPath('userData'), 'kyoa.db')
  return openUserDatabase(resolvedPath)
}

/**
 * Returns whether a user habit database is currently open.
 */
export function isUserDatabaseOpen(): boolean {
  return dbInstance !== null
}

/**
 * Returns the active user's SQLite habit database instance.
 */
export function getDatabase(): Database.Database {
  if (!dbInstance) {
    throw new Error('No authenticated user database is open. Please log in first.')
  }
  return dbInstance
}

/**
 * Cleanly closes the active user habit SQLite connection.
 */
export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
}
