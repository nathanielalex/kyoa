import type Database from 'better-sqlite3'
import { getLocalDateString } from '../../shared/schedule'
import {
  CompletionLevel,
  DayCompletion,
  Habit,
  HabitMilestoneProgress,
  UpsertCompletionInput
} from '../../shared/types'
import { getDatabase } from './connection'
import { getHabitById } from './habitRepository'
import { syncHabitMilestones } from './milestoneRepository'
import { getTypedAppSettings } from './settingsRepository'

interface CompletionRow {
  completed_date: string
  level: CompletionLevel
  count: number
  note: string
}

export function listCompletionsByHabit(
  habitId: string,
  startDate: string,
  endDate: string,
  db: Database.Database = getDatabase()
): Record<string, DayCompletion> {
  const rows = db
    .prepare(
      `SELECT completed_date, level, count, note
       FROM habit_completions
       WHERE habit_id = ? AND completed_date >= ? AND completed_date <= ?
       ORDER BY completed_date ASC`
    )
    .all(habitId, startDate, endDate) as CompletionRow[]

  const result: Record<string, DayCompletion> = {}
  for (const row of rows) {
    result[row.completed_date] = {
      level: row.level,
      count: row.count,
      note: row.note || undefined
    }
  }
  return result
}

function assertHabitWritable(habitId: string, db: Database.Database): void {
  const row = db
    .prepare('SELECT is_archived FROM habits WHERE id = ?')
    .get(habitId) as { is_archived: number } | undefined

  if (!row) {
    throw new Error(`Habit not found: ${habitId}`)
  }
  if (row.is_archived === 1) {
    throw new Error('Cannot log completions for an archived habit. Restore it first.')
  }
}

export function upsertCompletion(
  input: UpsertCompletionInput,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): { habit: Habit; completion: DayCompletion; milestones: HabitMilestoneProgress } {
  assertHabitWritable(input.habitId, db)
  const trimmedNote = input.note?.trim() ?? ''
  const normalizedCount =
    input.count !== undefined ? input.count : input.level === 0 ? 0 : input.level >= 3 ? 2 : 1
  const now = new Date().toISOString()

  if (input.level === 0 && trimmedNote === '') {
    db.prepare('DELETE FROM habit_completions WHERE habit_id = ? AND completed_date = ?').run(
      input.habitId,
      input.date
    )
  } else {
    db.prepare(
      `INSERT INTO habit_completions (
        habit_id, completed_date, level, count, note, created_at, updated_at
      ) VALUES (
        @habit_id, @completed_date, @level, @count, @note, @created_at, @updated_at
      )
      ON CONFLICT(habit_id, completed_date) DO UPDATE SET
        level = excluded.level,
        count = excluded.count,
        note = excluded.note,
        updated_at = excluded.updated_at`
    ).run({
      habit_id: input.habitId,
      completed_date: input.date,
      level: input.level,
      count: normalizedCount,
      note: trimmedNote,
      created_at: now,
      updated_at: now
    })
  }

  const habit = getHabitById(input.habitId, todayDate, db)
  if (!habit) {
    throw new Error(`Habit not found: ${input.habitId}`)
  }

  const milestones = syncHabitMilestones(habit.id, habit.streak, habit.bestStreak, todayDate, db)

  return {
    habit,
    completion: {
      level: input.level,
      count: normalizedCount,
      note: trimmedNote || undefined
    },
    milestones
  }
}

export function toggleTodayCompletion(
  habitId: string,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): { habit: Habit; completedToday: boolean } {
  assertHabitWritable(habitId, db)
  const existing = db
    .prepare(
      `SELECT level, note FROM habit_completions
       WHERE habit_id = ? AND completed_date = ?`
    )
    .get(habitId, todayDate) as { level: CompletionLevel; note: string } | undefined

  const isCurrentlyDone = existing !== undefined && existing.level > 0
  const { quickCheckInLevel } = getTypedAppSettings(db)
  const nextLevel: CompletionLevel = isCurrentlyDone ? 0 : quickCheckInLevel
  const nextCount = isCurrentlyDone ? 0 : quickCheckInLevel >= 3 ? 2 : 1

  const { habit } = upsertCompletion(
    {
      habitId,
      date: todayDate,
      level: nextLevel,
      count: nextCount,
      note: isCurrentlyDone ? '' : existing?.note || ''
    },
    todayDate,
    db
  )

  return {
    habit,
    completedToday: !isCurrentlyDone
  }
}
