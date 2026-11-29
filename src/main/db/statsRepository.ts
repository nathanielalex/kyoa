import type Database from 'better-sqlite3'
import { getLocalDateString } from '../../shared/schedule'
import { HeroStatsSummary, TopStreakHabitSummary } from '../../shared/types'
import { getDatabase } from './connection'
import { listHabits } from './habitRepository'

function getStreakStatusLabel(bestStreak: number): string {
  if (bestStreak >= 7) {
    return 'On fire!'
  }
  if (bestStreak >= 3) {
    return 'Building momentum!'
  }
  if (bestStreak >= 1) {
    return 'Keep it up!'
  }
  return 'Start today'
}

/**
 * Computes hero dashboard summary metrics across all active habits for a given local date.
 */
export function getHeroStatsSummary(
  todayDate: string = getLocalDateString(),
  db: Database.Database = getDatabase()
): HeroStatsSummary {
  const habits = listHabits({ includeArchived: false, todayDate }, db)
  const totalActiveHabits = habits.length
  const completedTodayCount = habits.filter((h) => h.completedToday).length
  const todayCompletionPercent =
    totalActiveHabits > 0 ? Math.round((completedTodayCount / totalActiveHabits) * 100) : 0
  const allTimeBestStreak = habits.reduce((max, h) => Math.max(max, h.bestStreak), 0)

  const activeStreakHabits = habits
    .filter((h) => h.streak > 0)
    .sort((a, b) => {
      if (b.streak !== a.streak) return b.streak - a.streak
      if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak
      if (b.completedToday !== a.completedToday) {
        return Number(b.completedToday) - Number(a.completedToday)
      }
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
      return a.createdAt.localeCompare(b.createdAt)
    })

  const leader = activeStreakHabits[0]
  const topStreakHabit: TopStreakHabitSummary | null = leader
    ? {
        id: leader.id,
        title: leader.title,
        category: leader.category,
        streak: leader.streak,
        bestStreak: leader.bestStreak,
        color: leader.color,
        iconName: leader.iconName
      }
    : null

  const bestStreak = topStreakHabit?.streak ?? 0

  return {
    bestStreak,
    allTimeBestStreak,
    topStreakHabit,
    completedTodayCount,
    totalActiveHabits,
    todayCompletionPercent,
    streakStatusLabel: getStreakStatusLabel(bestStreak)
  }
}
