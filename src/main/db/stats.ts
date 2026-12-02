import {
  addDaysToDateString,
  DAYS_OF_WEEK,
  getCurrentWeekDateStrings,
  parseDateStringUTC
} from '../../shared/schedule'
import { HabitFrequency, WeekStartDay } from '../../shared/types'

export interface ComputedHabitStats {
  streak: number
  bestStreak: number
  completedToday: boolean
  last7Days: boolean[]
}

function getScheduledDaySet(frequency: HabitFrequency): Set<number> | null {
  if (frequency.type !== 'specific_days' || frequency.days.length === 0) {
    return null
  }
  const set = new Set<number>()
  for (const day of frequency.days) {
    const found = DAYS_OF_WEEK.find((d) => d.key === day)
    if (found) {
      set.add(found.jsDay)
    }
  }
  return set.size > 0 ? set : null
}

/**
 * Computes derived streak and weekly completion metrics from a habit's completed dates.
 */
export function computeHabitStats(
  frequency: HabitFrequency,
  completedDates: Set<string>,
  todayStr: string,
  weekStartDay: WeekStartDay = 'monday'
): ComputedHabitStats {
  const completedToday = completedDates.has(todayStr)
  const currentWeekDates = getCurrentWeekDateStrings(todayStr, weekStartDay)
  const last7Days = currentWeekDates.map((d) => completedDates.has(d))

  // Filter out future dates when computing historical/current streaks
  const validDates = Array.from(completedDates)
    .filter((d) => d <= todayStr)
    .sort()

  if (validDates.length === 0) {
    return {
      streak: 0,
      bestStreak: 0,
      completedToday,
      last7Days
    }
  }

  const scheduledDays = getScheduledDaySet(frequency)
  const earliestDate = validDates[0]

  // 1. Compute active streak backwards from today (with grace if today isn't completed yet)
  let streak = 0
  let cursor = completedToday ? todayStr : addDaysToDateString(todayStr, -1)

  while (cursor >= earliestDate) {
    const isDone = completedDates.has(cursor)
    if (isDone) {
      streak++
      cursor = addDaysToDateString(cursor, -1)
      continue
    }

    if (scheduledDays) {
      const jsDay = parseDateStringUTC(cursor).getUTCDay()
      if (!scheduledDays.has(jsDay)) {
        // Non-scheduled rest day does not break a specific_days streak
        cursor = addDaysToDateString(cursor, -1)
        continue
      }
    }

    break
  }

  // 2. Compute all-time best streak from earliestDate to todayStr
  let bestStreak = 0
  let running = 0
  let scan = earliestDate

  while (scan <= todayStr) {
    if (completedDates.has(scan)) {
      running++
      if (running > bestStreak) {
        bestStreak = running
      }
    } else if (scheduledDays) {
      const jsDay = parseDateStringUTC(scan).getUTCDay()
      if (scheduledDays.has(jsDay)) {
        running = 0
      }
    } else {
      running = 0
    }

    scan = addDaysToDateString(scan, 1)
  }

  return {
    streak,
    bestStreak: Math.max(bestStreak, streak),
    completedToday,
    last7Days
  }
}
