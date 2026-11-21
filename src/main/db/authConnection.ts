import Database from 'better-sqlite3'
import { app } from 'electron'
import { mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { runAuthMigrations } from './authMigrations'

let authDbInstance: Database.Database | null = null

/**
 * Initializes the central authentication SQLite database (`auth.db`).
 * Pass `:memory:` or a custom file path in tests.
 */
export function initAuthDatabase(dbPath?: string): Database.Database {
  if (authDbInstance) {
    return authDbInstance
  }

  const resolvedPath = dbPath ?? join(app.getPath('userData'), 'auth.db')
  if (resolvedPath !== ':memory:') {
    mkdirSync(dirname(resolvedPath), { recursive: true })
  }

  const db = new Database(resolvedPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.pragma('busy_timeout = 5000')

  runAuthMigrations(db)

  authDbInstance = db
  return db
}

/**
 * Returns the active central auth SQLite database instance.
 */
export function getAuthDatabase(): Database.Database {
  if (!authDbInstance) {
    throw new Error('Auth database has not been initialized. Call initAuthDatabase() first.')
  }
  return authDbInstance
}

/**
 * Cleanly closes the central auth SQLite connection.
 */
export function closeAuthDatabase(): void {
  if (authDbInstance) {
    authDbInstance.close()
    authDbInstance = null
  }
}
