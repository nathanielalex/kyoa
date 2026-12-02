import type Database from 'better-sqlite3'
import { AppSettings, parseAppSettings } from '../../shared/settings'
import { getDatabase } from './connection'

export function getSetting<T = unknown>(
  key: string,
  db: Database.Database = getDatabase()
): T | null {
  const row = db.prepare('SELECT value FROM app_settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined

  if (!row) {
    return null
  }

  try {
    return JSON.parse(row.value) as T
  } catch {
    return row.value as unknown as T
  }
}

export function setSetting(
  key: string,
  value: unknown,
  db: Database.Database = getDatabase()
): void {
  const now = new Date().toISOString()
  const serialized = JSON.stringify(value)

  db.prepare(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       updated_at = excluded.updated_at`
  ).run(key, serialized, now)
}

export function getAllSettings(
  db: Database.Database = getDatabase()
): Record<string, unknown> {
  const rows = db.prepare('SELECT key, value FROM app_settings').all() as Array<{
    key: string
    value: string
  }>

  const result: Record<string, unknown> = {}
  for (const row of rows) {
    try {
      result[row.key] = JSON.parse(row.value)
    } catch {
      result[row.key] = row.value
    }
  }
  return result
}

export function getTypedAppSettings(db: Database.Database = getDatabase()): AppSettings {
  return parseAppSettings(getAllSettings(db))
}

export function resetAllSettings(db: Database.Database = getDatabase()): void {
  db.prepare('DELETE FROM app_settings').run()
}
