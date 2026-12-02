import type { WeekStartDay } from './settings'
import { DayOfWeek, Habit, HabitFrequency } from './types'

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

/**
 * Returns YYYY-MM-DD in the user's local timezone.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses a YYYY-MM-DD string into a UTC midnight Date object for safe calendar arithmetic.
 */
export function parseDateStringUTC(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

/**
 * Formats a UTC Date object into YYYY-MM-DD.
 */
export function formatDateStringUTC(date: Date): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Adds a signed number of days to a YYYY-MM-DD date string.
 */
export function addDaysToDateString(dateStr: string, deltaDays: number): string {
  const d = parseDateStringUTC(dateStr)
  d.setUTCDate(d.getUTCDate() + deltaDays)
  return formatDateStringUTC(d)
}

/**
 * Returns the 7 YYYY-MM-DD strings for the week containing `referenceDateStr`.
 */
export function getCurrentWeekDateStrings(
  referenceDateStr: string,
  weekStartDay: WeekStartDay = 'monday'
): string[] {
  const ref = parseDateStringUTC(referenceDateStr)
  const jsDay = ref.getUTCDay() // 0=Sun, 1=Mon, ..., 6=Sat
  const offsetFromStart = weekStartDay === 'sunday' ? -jsDay : jsDay === 0 ? -6 : 1 - jsDay
  const weekStart = new Date(ref)
  weekStart.setUTCDate(ref.getUTCDate() + offsetFromStart)

  const week: string[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart)
    d.setUTCDate(weekStart.getUTCDate() + i)
    week.push(formatDateStringUTC(d))
  }
  return week
}
