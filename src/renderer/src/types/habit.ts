export type HabitCategory = 'All' | 'Fitness' | 'Coding' | 'Mindfulness' | 'Productivity' | 'Daily'

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

export type HabitFrequency =
  | { type: 'daily'; timeOfDay?: string }
  | { type: 'weekly_target'; targetPerWeek: number; timeOfDay?: string }
  | { type: 'specific_days'; days: DayOfWeek[]; timeOfDay?: string }

export interface Habit {
  id: string
  title: string
  category: HabitCategory
  schedule: string
  frequency?: HabitFrequency
  streak: number
  bestStreak: number
  completedToday: boolean
  color: 'sky' | 'coral' | 'lilac' | 'yellow' | 'mint' | 'peach'
  iconName: string
  last7Days: boolean[] // Sunday to Saturday or last 7 days completion
  description?: string
}

export type FilterTab = 'All' | 'Fitness' | 'Coding' | 'Mindfulness' | 'Productivity'
