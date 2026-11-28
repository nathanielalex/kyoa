export const IPC_CHANNELS = {
  AUTH_GET_SESSION: 'auth:getSession',
  AUTH_REGISTER: 'auth:register',
  AUTH_LOGIN: 'auth:login',
  AUTH_LOGOUT: 'auth:logout',
  HABITS_LIST: 'habits:list',
  HABITS_GET_BY_ID: 'habits:getById',
  HABITS_CREATE: 'habits:create',
  HABITS_UPDATE: 'habits:update',
  HABITS_SET_ARCHIVED: 'habits:setArchived',
  HABITS_DELETE: 'habits:delete',
  COMPLETIONS_LIST_BY_HABIT: 'completions:listByHabit',
  COMPLETIONS_UPSERT: 'completions:upsert',
  COMPLETIONS_TOGGLE_TODAY: 'completions:toggleToday',
  MILESTONES_LIST_BY_HABIT: 'milestones:listByHabit',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
  SETTINGS_GET_ALL: 'settings:getAll'
} as const
