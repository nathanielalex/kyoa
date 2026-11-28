export type MilestoneTier = 'starter' | 'bronze' | 'silver' | 'gold' | 'legend'

export interface MilestoneDefinition {
  key: string
  title: string
  subtitle: string
  rewardLabel: string
  targetDays: number
  tier: MilestoneTier
}

export const MILESTONE_CATALOG: readonly MilestoneDefinition[] = [
  {
    key: 'streak_7',
    title: '7-Day Streak',
    subtitle: 'Building Momentum',
    rewardLabel: '7-Day Spark Badge',
    targetDays: 7,
    tier: 'starter'
  },
  {
    key: 'streak_30',
    title: '30-Day Streak',
    subtitle: 'Consistent Action',
    rewardLabel: '30-Day Bronze Trophy',
    targetDays: 30,
    tier: 'bronze'
  },
  {
    key: 'streak_60',
    title: '60-Day Streak',
    subtitle: 'Unshakeable Routine',
    rewardLabel: '60-Day Silver Trophy',
    targetDays: 60,
    tier: 'silver'
  },
  {
    key: 'streak_100',
    title: '100-Day Streak',
    subtitle: 'Century Club',
    rewardLabel: '100-Day Gold Trophy',
    targetDays: 100,
    tier: 'gold'
  },
  {
    key: 'streak_365',
    title: '365-Day Streak',
    subtitle: 'Year of Mastery',
    rewardLabel: '365-Day Legend Trophy',
    targetDays: 365,
    tier: 'legend'
  }
] as const
