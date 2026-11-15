export type HabitCategory = 'All' | 'Fitness' | 'Coding' | 'Mindfulness' | 'Productivity' | 'Daily'

export interface Habit {
  id: string
  title: string
  category: HabitCategory
  schedule: string
  streak: number
  bestStreak: number
  completedToday: boolean
  color: 'sky' | 'coral' | 'lilac' | 'yellow' | 'mint' | 'peach'
  iconName: string
  last7Days: boolean[] // Sunday to Saturday or last 7 days completion
  description?: string
}

export type FilterTab = 'All' | 'Fitness' | 'Coding' | 'Mindfulness' | 'Productivity'
