import type { MilestoneDefinition, MilestoneTier } from './milestones'
import type {
  AppSettingKey,
  AppSettings,
  DefaultHeatmapView,
  HeatmapTheme,
  QuickCheckInLevel,
  WeekStartDay
} from './settings'

export type { MilestoneDefinition, MilestoneTier }
export type {
  AppSettingKey,
  AppSettings,
  DefaultHeatmapView,
  HeatmapTheme,
  QuickCheckInLevel,
  WeekStartDay
}

export type HabitCategory = 'All' | 'Fitness' | 'Coding' | 'Mindfulness' | 'Productivity' | 'Daily'

export type StoredHabitCategory = Exclude<HabitCategory, 'All'>

export type HabitColor = 'sky' | 'coral' | 'lilac' | 'yellow' | 'mint' | 'peach'

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

export type HabitFrequency =
  | { type: 'daily'; timeOfDay?: string }
  | { type: 'weekly_target'; targetPerWeek: number; timeOfDay?: string }
  | { type: 'specific_days'; days: DayOfWeek[]; timeOfDay?: string }

export type CompletionLevel = 0 | 1 | 2 | 3 | 4

export interface DayCompletion {
  level: CompletionLevel
  count: number
  note?: string
}

export interface Habit {
  id: string
  title: string
  category: StoredHabitCategory
  schedule: string
  frequency: HabitFrequency
  streak: number
  bestStreak: number
  completedToday: boolean
  color: HabitColor
  iconName: string
  last7Days: boolean[] // Monday to Sunday of the current local week
  description?: string
  sortOrder: number
  isArchived: boolean
  createdAt: string
  updatedAt: string
}

export type FilterTab = 'All' | 'Fitness' | 'Coding' | 'Mindfulness' | 'Productivity'

export interface CreateHabitInput {
  title: string
  category: StoredHabitCategory
  frequency: HabitFrequency
  color: HabitColor
  iconName: string
  description?: string
}

export interface UpdateHabitInput {
  title?: string
  category?: StoredHabitCategory
  frequency?: HabitFrequency
  color?: HabitColor
  iconName?: string
  description?: string
  sortOrder?: number
}

export interface UpsertCompletionInput {
  habitId: string
  date: string // YYYY-MM-DD
  level: CompletionLevel
  count?: number
  note?: string
}

export interface ListHabitsOptions {
  includeArchived?: boolean
  todayDate?: string // YYYY-MM-DD
}

export interface AuthUser {
  id: string
  username: string
  displayName: string
  createdAt: string
}

export interface RegisterInput {
  username: string
  displayName?: string
  password: string
}

export interface LoginInput {
  username: string
  password: string
}

export interface AuthResult {
  user: AuthUser
}

export interface UpdateProfileInput {
  displayName: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export interface HabitMilestoneItem extends MilestoneDefinition {
  achieved: boolean
  achievedAt?: string
  achievedDate?: string
}

export interface HabitMilestoneProgress {
  habitId: string
  currentStreak: number
  bestStreak: number
  unlockedCount: number
  totalCount: number
  nextMilestone: MilestoneDefinition | null
  progressCurrent: number
  progressTarget: number
  progressPercent: number
  daysRemaining: number
  milestones: HabitMilestoneItem[]
  newlyUnlocked: HabitMilestoneItem[]
}

export interface AuthSessionState {
  user: AuthUser | null
  hasUsers: boolean
}

export interface TopStreakHabitSummary {
  id: string
  title: string
  category: StoredHabitCategory
  streak: number
  bestStreak: number
  color: HabitColor
  iconName: string
}

export interface HeroStatsSummary {
  bestStreak: number
  allTimeBestStreak: number
  topStreakHabit: TopStreakHabitSummary | null
  completedTodayCount: number
  totalActiveHabits: number
  todayCompletionPercent: number
  streakStatusLabel: string
}

export interface KyoaApi {
  auth: {
    getSession: () => Promise<AuthSessionState>
    register: (input: RegisterInput) => Promise<AuthResult>
    login: (input: LoginInput) => Promise<AuthResult>
    logout: () => Promise<void>
    updateProfile: (input: UpdateProfileInput) => Promise<AuthUser>
    changePassword: (input: ChangePasswordInput) => Promise<void>
  }
  habits: {
    list: (options?: ListHabitsOptions) => Promise<Habit[]>
    getById: (id: string, todayDate?: string) => Promise<Habit | null>
    create: (input: CreateHabitInput, todayDate?: string) => Promise<Habit>
    update: (id: string, input: UpdateHabitInput, todayDate?: string) => Promise<Habit>
    setArchived: (id: string, archived: boolean, todayDate?: string) => Promise<Habit>
    delete: (id: string) => Promise<{ deleted: boolean }>
  }
  completions: {
    listByHabit: (
      habitId: string,
      startDate: string,
      endDate: string
    ) => Promise<Record<string, DayCompletion>>
    upsert: (
      input: UpsertCompletionInput,
      todayDate?: string
    ) => Promise<{
      habit: Habit
      completion: DayCompletion
      milestones: HabitMilestoneProgress
    }>
    toggleToday: (
      habitId: string,
      todayDate?: string
    ) => Promise<{
      habit: Habit
      completedToday: boolean
    }>
  }
  milestones: {
    listByHabit: (habitId: string, todayDate?: string) => Promise<HabitMilestoneProgress>
  }
  stats: {
    getHeroSummary: (todayDate?: string) => Promise<HeroStatsSummary>
  }
  settings: {
    get: <T = unknown>(key: string) => Promise<T | null>
    set: (key: string, value: unknown) => Promise<void>
    getAll: () => Promise<Record<string, unknown>>
    reset: () => Promise<void>
  }
}
