import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { runMigrations } from './migrations'

let dbInstance: Database.Database | null = null

/**
 * Initializes the SQLite connection, sets pragmas, and runs pending migrations.
 * Pass `:memory:` or a custom file path in tests.
 */
export function initDatabase(dbPath?: string): Database.Database {
  if (dbInstance) {
    return dbInstance
  }

  const resolvedPath = dbPath ?? join(app.getPath('userData'), 'kyoa.db')
  const db = new Database(resolvedPath)

  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.pragma('busy_timeout = 5000')

  runMigrations(db)

  dbInstance = db
  return db
}

/**
 * Returns the active SQLite database instance.
 */
export function getDatabase(): Database.Database {
  if (!dbInstance) {
    throw new Error('Database has not been initialized. Call initDatabase() first.')
  }
  return dbInstance
}

/**
 * Cleanly closes the SQLite connection.
 */
export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
}
