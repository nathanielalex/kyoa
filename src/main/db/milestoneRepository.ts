import type Database from 'better-sqlite3'
import { MILESTONE_CATALOG } from '../../shared/milestones'
import { getLocalDateString } from '../../shared/schedule'
import { HabitMilestoneItem, HabitMilestoneProgress } from '../../shared/types'
import { getDatabase } from './connection'
import { getHabitById } from './habitRepository'

interface MilestoneRow {
  milestone_key: string
  target_days: number
  achieved_at: string
  achieved_date: string
}

/**
 * Evaluates a habit's streak against the milestone catalog, permanently persisting any
 * newly achieved milestones in SQLite, and returns the full milestone progress summary.
 */
export function syncHabitMilestones(
  habitId: string,
  currentStreak: number,
  bestStreak: number,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): HabitMilestoneProgress {
  const existingRows = db
    .prepare(
      `SELECT milestone_key, target_days, achieved_at, achieved_date
       FROM habit_milestones
       WHERE habit_id = ?
       ORDER BY target_days ASC`
    )
    .all(habitId) as MilestoneRow[]

  const achievedMap = new Map<string, MilestoneRow>()
  for (const row of existingRows) {
    achievedMap.set(row.milestone_key, row)
  }

  const qualifyingStreak = Math.max(currentStreak, bestStreak)
  const now = new Date().toISOString()
  const newlyUnlockedKeys = new Set<string>()

  const insertStmt = db.prepare(
    `INSERT OR IGNORE INTO habit_milestones (
      habit_id, milestone_key, target_days, achieved_at, achieved_date
    ) VALUES (
      @habit_id, @milestone_key, @target_days, @achieved_at, @achieved_date
    )`
  )

  for (const def of MILESTONE_CATALOG) {
    if (qualifyingStreak >= def.targetDays && !achievedMap.has(def.key)) {
      const info = insertStmt.run({
        habit_id: habitId,
        milestone_key: def.key,
        target_days: def.targetDays,
        achieved_at: now,
        achieved_date: todayDate
      })
      if (info.changes > 0) {
        achievedMap.set(def.key, {
          milestone_key: def.key,
          target_days: def.targetDays,
          achieved_at: now,
          achieved_date: todayDate
        })
        newlyUnlockedKeys.add(def.key)
      }
    }
  }

  const milestones: HabitMilestoneItem[] = MILESTONE_CATALOG.map((def) => {
    const row = achievedMap.get(def.key)
    if (row) {
      return {
        ...def,
        achieved: true,
        achievedAt: row.achieved_at,
        achievedDate: row.achieved_date
      }
    }
    return {
      ...def,
      achieved: false
    }
  })

  const newlyUnlocked = milestones.filter((item) => newlyUnlockedKeys.has(item.key))
  const unlockedCount = milestones.filter((item) => item.achieved).length
  const totalCount = milestones.length
  const nextMilestoneItem = milestones.find((item) => !item.achieved) ?? null
  const nextMilestone = nextMilestoneItem
    ? {
        key: nextMilestoneItem.key,
        title: nextMilestoneItem.title,
        subtitle: nextMilestoneItem.subtitle,
        rewardLabel: nextMilestoneItem.rewardLabel,
        targetDays: nextMilestoneItem.targetDays,
        tier: nextMilestoneItem.tier
      }
    : null

  const lastTier = MILESTONE_CATALOG[MILESTONE_CATALOG.length - 1]
  const progressTarget = nextMilestone ? nextMilestone.targetDays : lastTier.targetDays
  const progressCurrent = nextMilestone
    ? Math.min(nextMilestone.targetDays, currentStreak)
    : lastTier.targetDays
  const progressPercent =
    progressTarget > 0 ? Math.min(100, Math.round((progressCurrent / progressTarget) * 100)) : 100
  const daysRemaining = nextMilestone ? Math.max(0, nextMilestone.targetDays - currentStreak) : 0

  return {
    habitId,
    currentStreak,
    bestStreak,
    unlockedCount,
    totalCount,
    nextMilestone,
    progressCurrent,
    progressTarget,
    progressPercent,
    daysRemaining,
    milestones,
    newlyUnlocked
  }
}

/**
 * Loads a habit and returns its up-to-date milestone progress (backfilling any earned tiers).
 */
export function getHabitMilestoneProgress(
  habitId: string,
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): HabitMilestoneProgress {
  const habit = getHabitById(habitId, todayDate, db)
  if (!habit) {
    throw new Error(`Habit not found: ${habitId}`)
  }

  return syncHabitMilestones(habit.id, habit.streak, habit.bestStreak, todayDate, db)
}
