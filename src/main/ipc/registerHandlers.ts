import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc'
import { validateSettingValue } from '../../shared/settings'
import {
  ChangePasswordInput,
  CreateHabitInput,
  HabitFrequency,
  ListHabitsOptions,
  LoginInput,
  RegisterInput,
  UpdateHabitInput,
  UpdateProfileInput,
  UpsertCompletionInput
} from '../../shared/types'
import {
  changeUserPassword,
  getSessionState,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile
} from '../auth/authService'
import {
  listCompletionsByHabit,
  toggleTodayCompletion,
  upsertCompletion
} from '../db/completionRepository'
import { isUserDatabaseOpen } from '../db/connection'
import {
  createHabit,
  deleteHabit,
  getHabitById,
  listHabits,
  setHabitArchived,
  updateHabit
} from '../db/habitRepository'
import { getHabitMilestoneProgress } from '../db/milestoneRepository'
import {
  getAllSettings,
  getSetting,
  resetAllSettings,
  setSetting
} from '../db/settingsRepository'
import { getHeroStatsSummary } from '../db/statsRepository'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function assertValidDate(date: string, label: string): void {
  if (!DATE_PATTERN.test(date)) {
    throw new Error(`Invalid ${label}: expected YYYY-MM-DD, received "${date}"`)
  }
}

function assertAuthenticated(): void {
  if (!isUserDatabaseOpen()) {
    throw new Error('Authentication required. Please log in first.')
  }
}

function assertValidFrequency(frequency: HabitFrequency): void {
  if (frequency.type === 'weekly_target') {
    if (
      !Number.isInteger(frequency.targetPerWeek) ||
      frequency.targetPerWeek < 1 ||
      frequency.targetPerWeek > 7
    ) {
      throw new Error('Weekly target must be an integer between 1 and 7')
    }
    return
  }
  if (frequency.type === 'specific_days') {
    if (!Array.isArray(frequency.days) || frequency.days.length === 0) {
      throw new Error('Specific days schedule requires at least one day')
    }
    return
  }
  if (frequency.type !== 'daily') {
    throw new Error('Invalid habit frequency type')
  }
}

export function registerIpcHandlers(): void {
  // Authentication
  ipcMain.handle(IPC_CHANNELS.AUTH_GET_SESSION, () => {
    return getSessionState()
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_REGISTER, (_event, input: RegisterInput) => {
    return registerUser(input)
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_LOGIN, (_event, input: LoginInput) => {
    return loginUser(input)
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_LOGOUT, () => {
    logoutUser()
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_UPDATE_PROFILE, (_event, input: UpdateProfileInput) => {
    assertAuthenticated()
    return updateUserProfile(input)
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_CHANGE_PASSWORD, (_event, input: ChangePasswordInput) => {
    assertAuthenticated()
    changeUserPassword(input)
  })

  // Habits
  ipcMain.handle(IPC_CHANNELS.HABITS_LIST, (_event, options?: ListHabitsOptions) => {
    assertAuthenticated()
    if (options?.todayDate) {
      assertValidDate(options.todayDate, 'todayDate')
    }
    return listHabits(options)
  })

  ipcMain.handle(IPC_CHANNELS.HABITS_GET_BY_ID, (_event, id: string, todayDate?: string) => {
    assertAuthenticated()
    if (!id || typeof id !== 'string') {
      throw new Error('Habit id is required')
    }
    if (todayDate) {
      assertValidDate(todayDate, 'todayDate')
    }
    return getHabitById(id, todayDate)
  })

  ipcMain.handle(
    IPC_CHANNELS.HABITS_CREATE,
    (_event, input: CreateHabitInput, todayDate?: string) => {
      assertAuthenticated()
      if (!input?.title?.trim()) {
        throw new Error('Habit title is required')
      }
      assertValidFrequency(input.frequency)
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return createHabit(input, todayDate)
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.HABITS_UPDATE,
    (_event, id: string, input: UpdateHabitInput, todayDate?: string) => {
      assertAuthenticated()
      if (!id || typeof id !== 'string') {
        throw new Error('Habit id is required')
      }
      if (input.title !== undefined && !input.title.trim()) {
        throw new Error('Habit title cannot be empty')
      }
      if (input.frequency !== undefined) {
        assertValidFrequency(input.frequency)
      }
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return updateHabit(id, input, todayDate)
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.HABITS_SET_ARCHIVED,
    (_event, id: string, archived: boolean, todayDate?: string) => {
      assertAuthenticated()
      if (!id || typeof id !== 'string') {
        throw new Error('Habit id is required')
      }
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return setHabitArchived(id, Boolean(archived), todayDate)
    }
  )

  ipcMain.handle(IPC_CHANNELS.HABITS_DELETE, (_event, id: string) => {
    assertAuthenticated()
    if (!id || typeof id !== 'string') {
      throw new Error('Habit id is required')
    }
    return deleteHabit(id)
  })

  // Completions
  ipcMain.handle(
    IPC_CHANNELS.COMPLETIONS_LIST_BY_HABIT,
    (_event, habitId: string, startDate: string, endDate: string) => {
      assertAuthenticated()
      if (!habitId || typeof habitId !== 'string') {
        throw new Error('Habit id is required')
      }
      assertValidDate(startDate, 'startDate')
      assertValidDate(endDate, 'endDate')
      return listCompletionsByHabit(habitId, startDate, endDate)
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.COMPLETIONS_UPSERT,
    (_event, input: UpsertCompletionInput, todayDate?: string) => {
      assertAuthenticated()
      if (!input?.habitId) {
        throw new Error('Habit id is required')
      }
      assertValidDate(input.date, 'date')
      if (input.level < 0 || input.level > 4 || !Number.isInteger(input.level)) {
        throw new Error(`Invalid completion level: ${input.level}`)
      }
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return upsertCompletion(input, todayDate)
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.COMPLETIONS_TOGGLE_TODAY,
    (_event, habitId: string, todayDate?: string) => {
      assertAuthenticated()
      if (!habitId || typeof habitId !== 'string') {
        throw new Error('Habit id is required')
      }
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return toggleTodayCompletion(habitId, todayDate)
    }
  )

  // Milestones
  ipcMain.handle(
    IPC_CHANNELS.MILESTONES_LIST_BY_HABIT,
    (_event, habitId: string, todayDate?: string) => {
      assertAuthenticated()
      if (!habitId || typeof habitId !== 'string') {
        throw new Error('Habit id is required')
      }
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return getHabitMilestoneProgress(habitId, todayDate)
    }
  )

  // Stats
  ipcMain.handle(IPC_CHANNELS.STATS_GET_HERO_SUMMARY, (_event, todayDate?: string) => {
    assertAuthenticated()
    if (todayDate) {
      assertValidDate(todayDate, 'todayDate')
    }
    return getHeroStatsSummary(todayDate)
  })

  // Settings
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, (_event, key: string) => {
    assertAuthenticated()
    if (!key || typeof key !== 'string') {
      throw new Error('Setting key is required')
    }
    return getSetting(key)
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SET, (_event, key: string, value: unknown) => {
    assertAuthenticated()
    if (!key || typeof key !== 'string') {
      throw new Error('Setting key is required')
    }
    validateSettingValue(key, value)
    setSetting(key, value)
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET_ALL, () => {
    assertAuthenticated()
    return getAllSettings()
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_RESET, () => {
    assertAuthenticated()
    resetAllSettings()
  })
}
