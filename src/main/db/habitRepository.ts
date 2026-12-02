import type Database from 'better-sqlite3'
import { randomUUID } from 'crypto'
import { formatSchedule, getLocalDateString } from '../../shared/schedule'
import {
  CreateHabitInput,
  DayOfWeek,
  Habit,
  HabitColor,
  HabitFrequency,
  ListHabitsOptions,
  StoredHabitCategory,
  UpdateHabitInput,
  WeekStartDay
} from '../../shared/types'
import { getDatabase } from './connection'
import { getTypedAppSettings } from './settingsRepository'
import { computeHabitStats } from './stats'

export interface HabitRow {
  id: string
  title: string
  category: StoredHabitCategory
  description: string
  color: HabitColor
  icon_name: string
  frequency_type: HabitFrequency['type']
  target_per_week: number | null
  specific_days: string | null
  time_of_day: string | null
  sort_order: number
  is_archived: number
  created_at: string
  updated_at: string
}

function rowToFrequency(row: HabitRow): HabitFrequency {
  const timeOfDay = row.time_of_day ?? undefined
  if (row.frequency_type === 'weekly_target') {
    return {
      type: 'weekly_target',
      targetPerWeek: row.target_per_week ?? 3,
      timeOfDay
    }
  }
  if (row.frequency_type === 'specific_days') {
    let days: DayOfWeek[] = []
    if (row.specific_days) {
      try {
        const parsed = JSON.parse(row.specific_days)
        if (Array.isArray(parsed)) {
          days = parsed as DayOfWeek[]
        }
      } catch {
        days = []
      }
    }
    return {
      type: 'specific_days',
      days,
      timeOfDay
    }
  }
  return {
    type: 'daily',
    timeOfDay
  }
}

function frequencyToColumns(frequency: HabitFrequency): {
  frequency_type: HabitFrequency['type']
  target_per_week: number | null
  specific_days: string | null
  time_of_day: string | null
} {
  const timeOfDay = frequency.timeOfDay?.trim() || null
  if (frequency.type === 'weekly_target') {
    return {
      frequency_type: 'weekly_target',
      target_per_week: frequency.targetPerWeek,
      specific_days: null,
      time_of_day: timeOfDay
    }
  }
  if (frequency.type === 'specific_days') {
    return {
      frequency_type: 'specific_days',
      target_per_week: null,
      specific_days: JSON.stringify(frequency.days),
      time_of_day: timeOfDay
    }
  }
  return {
    frequency_type: 'daily',
    target_per_week: null,
    specific_days: null,
    time_of_day: timeOfDay
  }
}

function hydrateHabit(
  row: HabitRow,
  completedDates: Set<string>,
  todayDate: string,
  weekStartDay: WeekStartDay = 'monday'
): Habit {
  const frequency = rowToFrequency(row)
  const stats = computeHabitStats(frequency, completedDates, todayDate, weekStartDay)

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    schedule: formatSchedule(frequency),
    frequency,
    streak: stats.streak,
    bestStreak: stats.bestStreak,
    completedToday: stats.completedToday,
    color: row.color,
    iconName: row.icon_name,
    last7Days: stats.last7Days,
    description: row.description || undefined,
    sortOrder: row.sort_order,
    isArchived: row.is_archived === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

function getCompletionDatesByHabitIds(
  db: Database.Database,
  habitIds: string[]
): Map<string, Set<string>> {
  const result = new Map<string, Set<string>>()
  if (habitIds.length === 0) {
    return result
  }

  for (const id of habitIds) {
    result.set(id, new Set<string>())
  }

  const placeholders = habitIds.map(() => '?').join(', ')
  const rows = db
    .prepare(
      `SELECT habit_id, completed_date
       FROM habit_completions
       WHERE level > 0 AND habit_id IN (${placeholders})`
    )
    .all(...habitIds) as Array<{ habit_id: string; completed_date: string }>

  for (const row of rows) {
    result.get(row.habit_id)?.add(row.completed_date)
  }

  return result
}

export function listHabits(
  options: ListHabitsOptions = {},
  db: Database.Database = getDatabase()
): Habit[] {
  const includeArchived = options.includeArchived ?? false
  const todayDate = options.todayDate ?? getLocalDateString()

  const rows = (
    includeArchived
      ? db
          .prepare(
            `SELECT * FROM habits
             ORDER BY is_archived ASC, sort_order ASC, created_at DESC`
          )
          .all()
      : db
          .prepare(
            `SELECT * FROM habits
             WHERE is_archived = 0
             ORDER BY sort_order ASC, created_at DESC`
          )
          .all()
  ) as HabitRow[]

  const datesByHabit = getCompletionDatesByHabitIds(
    db,
    rows.map((r) => r.id)
  )
  const { weekStartDay } = getTypedAppSettings(db)

  return rows.map((row) =>
    hydrateHabit(row, datesByHabit.get(row.id) ?? new Set(), todayDate, weekStartDay)
  )
}

export function getHabitById(
  id: string,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): Habit | null {
  const row = db.prepare('SELECT * FROM habits WHERE id = ?').get(id) as HabitRow | undefined
  if (!row) {
    return null
  }

  const datesByHabit = getCompletionDatesByHabitIds(db, [row.id])
  const { weekStartDay } = getTypedAppSettings(db)
  return hydrateHabit(row, datesByHabit.get(row.id) ?? new Set(), todayDate, weekStartDay)
}

export function createHabit(
  input: CreateHabitInput,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): Habit {
  const now = new Date().toISOString()
  const id = randomUUID()
  const freqCols = frequencyToColumns(input.frequency)

  const maxOrderRow = db
    .prepare('SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM habits')
    .get() as { max_order: number }

  db.prepare(
    `INSERT INTO habits (
      id, title, category, description, color, icon_name,
      frequency_type, target_per_week, specific_days, time_of_day,
      sort_order, is_archived, created_at, updated_at
    ) VALUES (
      @id, @title, @category, @description, @color, @icon_name,
      @frequency_type, @target_per_week, @specific_days, @time_of_day,
      @sort_order, 0, @created_at, @updated_at
    )`
  ).run({
    id,
    title: input.title.trim(),
    category: input.category,
    description: input.description?.trim() ?? '',
    color: input.color,
    icon_name: input.iconName,
    ...freqCols,
    sort_order: maxOrderRow.max_order + 1,
    created_at: now,
    updated_at: now
  })

  const created = getHabitById(id, todayDate, db)
  if (!created) {
    throw new Error(`Failed to load newly created habit ${id}`)
  }
  return created
}

export function updateHabit(
  id: string,
  input: UpdateHabitInput,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): Habit {
  const existing = db.prepare('SELECT * FROM habits WHERE id = ?').get(id) as HabitRow | undefined
  if (!existing) {
    throw new Error(`Habit not found: ${id}`)
  }

  const nextFrequency = input.frequency ?? rowToFrequency(existing)
  const freqCols = frequencyToColumns(nextFrequency)
  const now = new Date().toISOString()

  db.prepare(
    `UPDATE habits
     SET title = @title,
         category = @category,
         description = @description,
         color = @color,
         icon_name = @icon_name,
         frequency_type = @frequency_type,
         target_per_week = @target_per_week,
         specific_days = @specific_days,
         time_of_day = @time_of_day,
         sort_order = @sort_order,
         updated_at = @updated_at
     WHERE id = @id`
  ).run({
    id,
    title: input.title !== undefined ? input.title.trim() : existing.title,
    category: input.category ?? existing.category,
    description: input.description !== undefined ? input.description.trim() : existing.description,
    color: input.color ?? existing.color,
    icon_name: input.iconName ?? existing.icon_name,
    ...freqCols,
    sort_order: input.sortOrder ?? existing.sort_order,
    updated_at: now
  })

  const updated = getHabitById(id, todayDate, db)
  if (!updated) {
    throw new Error(`Failed to load updated habit ${id}`)
  }
  return updated
}

export function setHabitArchived(
  id: string,
  archived: boolean,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): Habit {
  const now = new Date().toISOString()
  const info = db
    .prepare('UPDATE habits SET is_archived = ?, updated_at = ? WHERE id = ?')
    .run(archived ? 1 : 0, now, id)

  if (info.changes === 0) {
    throw new Error(`Habit not found: ${id}`)
  }

  const updated = getHabitById(id, todayDate, db)
  if (!updated) {
    throw new Error(`Failed to load habit ${id}`)
  }
  return updated
}

export function deleteHabit(
  id: string,
  db: Database.Database = getDatabase()
): { deleted: boolean } {
  const info = db.prepare('DELETE FROM habits WHERE id = ?').run(id)
  return { deleted: info.changes > 0 }
}
