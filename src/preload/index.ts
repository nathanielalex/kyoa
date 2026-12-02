import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import { IPC_CHANNELS } from '../shared/ipc'
import {
  ChangePasswordInput,
  CreateHabitInput,
  KyoaApi,
  ListHabitsOptions,
  LoginInput,
  RegisterInput,
  UpdateHabitInput,
  UpdateProfileInput,
  UpsertCompletionInput
} from '../shared/types'

// Custom APIs for renderer
const api: KyoaApi = {
  auth: {
    getSession: () => ipcRenderer.invoke(IPC_CHANNELS.AUTH_GET_SESSION),
    register: (input: RegisterInput) => ipcRenderer.invoke(IPC_CHANNELS.AUTH_REGISTER, input),
    login: (input: LoginInput) => ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGIN, input),
    logout: () => ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGOUT),
    updateProfile: (input: UpdateProfileInput) =>
      ipcRenderer.invoke(IPC_CHANNELS.AUTH_UPDATE_PROFILE, input),
    changePassword: (input: ChangePasswordInput) =>
      ipcRenderer.invoke(IPC_CHANNELS.AUTH_CHANGE_PASSWORD, input)
  },
  habits: {
    list: (options?: ListHabitsOptions) => ipcRenderer.invoke(IPC_CHANNELS.HABITS_LIST, options),
    getById: (id: string, todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.HABITS_GET_BY_ID, id, todayDate),
    create: (input: CreateHabitInput, todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.HABITS_CREATE, input, todayDate),
    update: (id: string, input: UpdateHabitInput, todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.HABITS_UPDATE, id, input, todayDate),
    setArchived: (id: string, archived: boolean, todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.HABITS_SET_ARCHIVED, id, archived, todayDate),
    delete: (id: string) => ipcRenderer.invoke(IPC_CHANNELS.HABITS_DELETE, id)
  },
  completions: {
    listByHabit: (habitId: string, startDate: string, endDate: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.COMPLETIONS_LIST_BY_HABIT, habitId, startDate, endDate),
    upsert: (input: UpsertCompletionInput, todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.COMPLETIONS_UPSERT, input, todayDate),
    toggleToday: (habitId: string, todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.COMPLETIONS_TOGGLE_TODAY, habitId, todayDate)
  },
  milestones: {
    listByHabit: (habitId: string, todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.MILESTONES_LIST_BY_HABIT, habitId, todayDate)
  },
  stats: {
    getHeroSummary: (todayDate?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.STATS_GET_HERO_SUMMARY, todayDate)
  },
  settings: {
    get: <T = unknown>(key: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET, key) as Promise<T | null>,
    set: (key: string, value: unknown) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SET, key, value),
    getAll: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET_ALL),
    reset: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_RESET)
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
