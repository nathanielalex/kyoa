import type Database from 'better-sqlite3'

interface Migration {
  version: number
  name: string
  sql: string
}

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS habits (
        id              TEXT PRIMARY KEY,
        title           TEXT NOT NULL CHECK(length(trim(title)) > 0),
        category        TEXT NOT NULL CHECK(category IN ('Fitness', 'Coding', 'Mindfulness', 'Productivity', 'Daily')),
        description     TEXT NOT NULL DEFAULT '',
        color           TEXT NOT NULL CHECK(color IN ('sky', 'coral', 'lilac', 'yellow', 'mint', 'peach')),
        icon_name       TEXT NOT NULL DEFAULT 'star',
        frequency_type  TEXT NOT NULL CHECK(frequency_type IN ('daily', 'weekly_target', 'specific_days')),
        target_per_week INTEGER CHECK(target_per_week IS NULL OR (target_per_week BETWEEN 1 AND 7)),
        specific_days   TEXT,
        time_of_day     TEXT,
        sort_order      INTEGER NOT NULL DEFAULT 0,
        is_archived     INTEGER NOT NULL DEFAULT 0 CHECK(is_archived IN (0, 1)),
        created_at      TEXT NOT NULL,
        updated_at      TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_habits_archived_sort
        ON habits (is_archived, sort_order ASC, created_at DESC);

      CREATE TABLE IF NOT EXISTS habit_completions (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        habit_id        TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        completed_date  TEXT NOT NULL CHECK(completed_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
        level           INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 0 AND 4),
        count           INTEGER NOT NULL DEFAULT 1 CHECK(count >= 0),
        note            TEXT NOT NULL DEFAULT '',
        created_at      TEXT NOT NULL,
        updated_at      TEXT NOT NULL,
        UNIQUE(habit_id, completed_date)
      );

      CREATE INDEX IF NOT EXISTS idx_habit_completions_date
        ON habit_completions (completed_date);

      CREATE TABLE IF NOT EXISTS app_settings (
        key        TEXT PRIMARY KEY,
        value      TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `
  },
  {
    version: 2,
    name: 'habit_milestones',
    sql: `
      CREATE TABLE IF NOT EXISTS habit_milestones (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        habit_id      TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        milestone_key TEXT NOT NULL,
        target_days   INTEGER NOT NULL CHECK(target_days > 0),
        achieved_at   TEXT NOT NULL,
        achieved_date TEXT NOT NULL CHECK(achieved_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
        UNIQUE(habit_id, milestone_key)
      );

      CREATE INDEX IF NOT EXISTS idx_habit_milestones_habit
        ON habit_milestones (habit_id, target_days ASC);
    `
  }
]

/**
 * Runs all pending schema migrations atomically using SQLite's PRAGMA user_version.
 */
export function runMigrations(db: Database.Database): void {
  const currentVersion = db.pragma('user_version', { simple: true }) as number

  for (const migration of MIGRATIONS) {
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
