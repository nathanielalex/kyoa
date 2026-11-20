import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc'
import {
  CreateHabitInput,
  ListHabitsOptions,
  UpdateHabitInput,
  UpsertCompletionInput
} from '../../shared/types'
import {
  listCompletionsByHabit,
  toggleTodayCompletion,
  upsertCompletion
} from '../db/completionRepository'
import {
  createHabit,
  deleteHabit,
  getHabitById,
  listHabits,
  setHabitArchived,
  updateHabit
} from '../db/habitRepository'
import { getAllSettings, getSetting, setSetting } from '../db/settingsRepository'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function assertValidDate(date: string, label: string): void {
  if (!DATE_PATTERN.test(date)) {
    throw new Error(`Invalid ${label}: expected YYYY-MM-DD, received "${date}"`)
  }
}

export function registerIpcHandlers(): void {
  // Habits
  ipcMain.handle(IPC_CHANNELS.HABITS_LIST, (_event, options?: ListHabitsOptions) => {
    if (options?.todayDate) {
      assertValidDate(options.todayDate, 'todayDate')
    }
    return listHabits(options)
  })

  ipcMain.handle(IPC_CHANNELS.HABITS_GET_BY_ID, (_event, id: string, todayDate?: string) => {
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
      if (!input?.title?.trim()) {
        throw new Error('Habit title is required')
      }
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return createHabit(input, todayDate)
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.HABITS_UPDATE,
    (_event, id: string, input: UpdateHabitInput, todayDate?: string) => {
      if (!id || typeof id !== 'string') {
        throw new Error('Habit id is required')
      }
      if (input.title !== undefined && !input.title.trim()) {
        throw new Error('Habit title cannot be empty')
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
    if (!id || typeof id !== 'string') {
      throw new Error('Habit id is required')
    }
    return deleteHabit(id)
  })

  // Completions
  ipcMain.handle(
    IPC_CHANNELS.COMPLETIONS_LIST_BY_HABIT,
    (_event, habitId: string, startDate: string, endDate: string) => {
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
      if (!habitId || typeof habitId !== 'string') {
        throw new Error('Habit id is required')
      }
      if (todayDate) {
        assertValidDate(todayDate, 'todayDate')
      }
      return toggleTodayCompletion(habitId, todayDate)
    }
  )

  // Settings
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, (_event, key: string) => {
    if (!key || typeof key !== 'string') {
      throw new Error('Setting key is required')
    }
    return getSetting(key)
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SET, (_event, key: string, value: unknown) => {
    if (!key || typeof key !== 'string') {
      throw new Error('Setting key is required')
    }
    setSetting(key, value)
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET_ALL, () => {
    return getAllSettings()
  })
}
