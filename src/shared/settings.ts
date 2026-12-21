import type { FilterTab } from './types'

export type WeekStartDay = 'monday' | 'sunday'
export type DefaultHeatmapView = 'currentYear' | 'last12Months'
export type QuickCheckInLevel = 1 | 2 | 3 | 4
export type HeatmapTheme = 'mint' | 'sky' | 'coral' | 'lilac' | 'yellow'

export interface AppSettings {
  weekStartDay: WeekStartDay
  defaultHeatmapView: DefaultHeatmapView
  quickCheckInLevel: QuickCheckInLevel
  defaultHomeCategory: FilterTab
  heatmapTheme: HeatmapTheme
  showWeeklyDots: boolean
  showCompletionToasts: boolean
}

export type AppSettingKey = keyof AppSettings

export const DEFAULT_APP_SETTINGS: AppSettings = {
  weekStartDay: 'monday',
  defaultHeatmapView: 'currentYear',
  quickCheckInLevel: 3,
  defaultHomeCategory: 'All',
  heatmapTheme: 'mint',
  showWeeklyDots: true,
  showCompletionToasts: true
}

export interface HeatmapThemeDefinition {
  id: HeatmapTheme
  label: string
  accent: string
  scale: readonly [string, string, string, string, string]
}

export const HEATMAP_THEMES: Record<HeatmapTheme, HeatmapThemeDefinition> = {
  mint: {
    id: 'mint',
    label: 'Mint Sage',
    accent: '#65C18C',
    scale: ['#EFE8DC', '#C6E7D1', '#8CD5A6', '#50B47A', '#2A7E4F']
  },
  sky: {
    id: 'sky',
    label: 'Sky Blue',
    accent: '#8DB5F5',
    scale: ['#EFE8DC', '#D4E4FC', '#A5C6F9', '#6B9DF2', '#2E62C4']
  },
  coral: {
    id: 'coral',
    label: 'Coral Pop',
    accent: '#F36B4F',
    scale: ['#EFE8DC', '#FCD5CC', '#F8A491', '#F36B4F', '#B83920']
  },
  lilac: {
    id: 'lilac',
    label: 'Lilac Haze',
    accent: '#C7B8F5',
    scale: ['#EFE8DC', '#E8E2FC', '#C7B8F5', '#9B82EC', '#5E43B8']
  },
  yellow: {
    id: 'yellow',
    label: 'Butter Sun',
    accent: '#FFD15C',
    scale: ['#EFE8DC', '#FFF0C2', '#FFE082', '#F5B82E', '#B87800']
  }
}

export const HEATMAP_THEME_LIST: readonly HeatmapThemeDefinition[] = [
  HEATMAP_THEMES.mint,
  HEATMAP_THEMES.sky,
  HEATMAP_THEMES.coral,
  HEATMAP_THEMES.lilac,
  HEATMAP_THEMES.yellow
]

const WEEK_START_DAYS: readonly WeekStartDay[] = ['monday', 'sunday']
const HEATMAP_VIEWS: readonly DefaultHeatmapView[] = ['currentYear', 'last12Months']
const QUICK_CHECKIN_LEVELS: readonly QuickCheckInLevel[] = [1, 2, 3, 4]
export const HOME_CATEGORIES: readonly FilterTab[] = [
  'All',
  'Fitness',
  'Coding',
  'Mindfulness',
  'Productivity',
  'Daily'
]
const HEATMAP_THEME_IDS: readonly HeatmapTheme[] = ['mint', 'sky', 'coral', 'lilac', 'yellow']

function isOneOf<T>(value: unknown, allowed: readonly T[]): value is T {
  return allowed.includes(value as T)
}

export function parseAppSettings(raw: Record<string, unknown> | null | undefined): AppSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_APP_SETTINGS }
  }

  return {
    weekStartDay: isOneOf(raw.weekStartDay, WEEK_START_DAYS)
      ? raw.weekStartDay
      : DEFAULT_APP_SETTINGS.weekStartDay,
    defaultHeatmapView: isOneOf(raw.defaultHeatmapView, HEATMAP_VIEWS)
      ? raw.defaultHeatmapView
      : DEFAULT_APP_SETTINGS.defaultHeatmapView,
    quickCheckInLevel: isOneOf(raw.quickCheckInLevel, QUICK_CHECKIN_LEVELS)
      ? raw.quickCheckInLevel
      : DEFAULT_APP_SETTINGS.quickCheckInLevel,
    defaultHomeCategory: isOneOf(raw.defaultHomeCategory, HOME_CATEGORIES)
      ? raw.defaultHomeCategory
      : DEFAULT_APP_SETTINGS.defaultHomeCategory,
    heatmapTheme: isOneOf(raw.heatmapTheme, HEATMAP_THEME_IDS)
      ? raw.heatmapTheme
      : DEFAULT_APP_SETTINGS.heatmapTheme,
    showWeeklyDots:
      typeof raw.showWeeklyDots === 'boolean'
        ? raw.showWeeklyDots
        : DEFAULT_APP_SETTINGS.showWeeklyDots,
    showCompletionToasts:
      typeof raw.showCompletionToasts === 'boolean'
        ? raw.showCompletionToasts
        : DEFAULT_APP_SETTINGS.showCompletionToasts
  }
}

export function validateSettingValue(key: string, value: unknown): void {
  switch (key) {
    case 'weekStartDay':
      if (!isOneOf(value, WEEK_START_DAYS)) {
        throw new Error('Invalid weekStartDay: expected "monday" or "sunday"')
      }
      return
    case 'defaultHeatmapView':
      if (!isOneOf(value, HEATMAP_VIEWS)) {
        throw new Error('Invalid defaultHeatmapView: expected "currentYear" or "last12Months"')
      }
      return
    case 'quickCheckInLevel':
      if (!isOneOf(value, QUICK_CHECKIN_LEVELS)) {
        throw new Error('Invalid quickCheckInLevel: expected integer 1, 2, 3, or 4')
      }
      return
    case 'defaultHomeCategory':
      if (!isOneOf(value, HOME_CATEGORIES)) {
        throw new Error('Invalid defaultHomeCategory value')
      }
      return
    case 'heatmapTheme':
      if (!isOneOf(value, HEATMAP_THEME_IDS)) {
        throw new Error('Invalid heatmapTheme value')
      }
      return
    case 'showWeeklyDots':
      if (typeof value !== 'boolean') {
        throw new Error('Invalid showWeeklyDots: expected boolean')
      }
      return
    case 'showCompletionToasts':
      if (typeof value !== 'boolean') {
        throw new Error('Invalid showCompletionToasts: expected boolean')
      }
      return
    default:
      return
  }
}
