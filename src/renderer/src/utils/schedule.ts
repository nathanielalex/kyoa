import { DayOfWeek, Habit, HabitFrequency } from '../types/habit'

export const DAYS_OF_WEEK: Array<{ key: DayOfWeek; short: string; jsDay: number }> = [
  { key: 'Mon', short: 'M', jsDay: 1 },
  { key: 'Tue', short: 'T', jsDay: 2 },
  { key: 'Wed', short: 'W', jsDay: 3 },
  { key: 'Thu', short: 'T', jsDay: 4 },
  { key: 'Fri', short: 'F', jsDay: 5 },
  { key: 'Sat', short: 'S', jsDay: 6 },
  { key: 'Sun', short: 'S', jsDay: 0 }
]

const DAY_ORDER: Record<DayOfWeek, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6
}

/**
 * Formats a structured HabitFrequency into a concise human-readable schedule label.
 */
export function formatSchedule(frequency: HabitFrequency): string {
  let base = 'Every day'

  if (frequency.type === 'weekly_target') {
    base = `${frequency.targetPerWeek}x a week`
  } else if (frequency.type === 'specific_days') {
    const sortedDays = [...frequency.days].sort((a, b) => DAY_ORDER[a] - DAY_ORDER[b])
    base = sortedDays.length === 7 ? 'Every day' : sortedDays.join(', ')
  }

  const time = frequency.timeOfDay?.trim()
  if (time && time.toLowerCase() !== 'anytime') {
    return `${base} • ${time}`
  }

  return base
}

/**
 * Returns the weekly target count for weekly_target habits, or null if not applicable.
 */
export function getWeeklyTarget(habit: Pick<Habit, 'frequency' | 'schedule'>): number | null {
  if (habit.frequency?.type === 'weekly_target') {
    return habit.frequency.targetPerWeek
  }
  const match = habit.schedule.match(/(\d+)x\s*a\s*week/i)
  if (match) {
    const parsed = Number.parseInt(match[1], 10)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  }
  return null
}

/**
 * Returns JS Date.getUTCDay() numbers (0=Sun..6=Sat) for specific_days habits, or null.
 */
export function getScheduledJsDays(habit: Pick<Habit, 'frequency' | 'schedule'>): number[] | null {
  if (habit.frequency?.type === 'specific_days') {
    return habit.frequency.days
      .map((day) => DAYS_OF_WEEK.find((d) => d.key === day)?.jsDay)
      .filter((d): d is number => d !== undefined)
  }
  if (habit.schedule.includes('Mon, Wed, Fri')) {
    return [1, 3, 5]
  }
  return null
}
