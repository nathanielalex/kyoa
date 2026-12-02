import Database from 'better-sqlite3'
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'crypto'
import { app } from 'electron'
import { basename, join } from 'path'
import {
  AuthResult,
  AuthSessionState,
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput
} from '../../shared/types'
import { getAuthDatabase } from '../db/authConnection'
import { closeDatabase, isUserDatabaseOpen, openUserDatabase } from '../db/connection'

interface UserRow {
  id: string
  username: string
  display_name: string
  password_hash: string
  password_salt: string
  db_filename: string
  created_at: string
  updated_at: string
}

const USERNAME_PATTERN = /^[a-zA-Z0-9_.-]{3,32}$/
const MIN_PASSWORD_LENGTH = 6
const MAX_DISPLAY_NAME_LENGTH = 40
const SCRYPT_KEY_LENGTH = 64

let currentUser: AuthUser | null = null

function resolveDataDir(dataDir?: string): string {
  return dataDir ?? app.getPath('userData')
}

function getUsersDbDir(dataDir: string): string {
  return join(dataDir, 'users')
}

function getUserDbPath(dataDir: string, dbFilename: string): string {
  const safeName = basename(dbFilename)
  if (!safeName || safeName !== dbFilename) {
    throw new Error('Invalid user database filename')
  }
  return join(getUsersDbDir(dataDir), safeName)
}

function rowToAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    createdAt: row.created_at
  }
}

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const resolvedSalt = salt ?? randomBytes(16).toString('hex')
  const derived = scryptSync(password, resolvedSalt, SCRYPT_KEY_LENGTH).toString('hex')
  return { hash: derived, salt: resolvedSalt }
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt)
  const expectedBuf = Buffer.from(expectedHash, 'hex')
  const actualBuf = Buffer.from(hash, 'hex')
  if (expectedBuf.length !== actualBuf.length) {
    return false
  }
  return timingSafeEqual(expectedBuf, actualBuf)
}

function saveSession(authDb: Database.Database, userId: string): void {
  const now = new Date().toISOString()
  authDb
    .prepare(
      `INSERT INTO auth_session (id, user_id, created_at, updated_at)
       VALUES (1, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         user_id = excluded.user_id,
         updated_at = excluded.updated_at`
    )
    .run(userId, now, now)
}

function clearSession(authDb: Database.Database): void {
  authDb.prepare('DELETE FROM auth_session WHERE id = 1').run()
}

export function getCurrentUser(): AuthUser | null {
  return currentUser
}

export function getSessionState(
  authDb: Database.Database = getAuthDatabase()
): AuthSessionState {
  const countRow = authDb.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number }
  const hasUsers = countRow.count > 0

  return {
    user: currentUser && isUserDatabaseOpen() ? currentUser : null,
    hasUsers
  }
}

export function restoreSession(
  dataDir?: string,
  authDb: Database.Database = getAuthDatabase()
): AuthUser | null {
  const sessionRow = authDb
    .prepare('SELECT user_id FROM auth_session WHERE id = 1')
    .get() as { user_id: string } | undefined

  if (!sessionRow) {
    currentUser = null
    return null
  }

  const userRow = authDb.prepare('SELECT * FROM users WHERE id = ?').get(sessionRow.user_id) as
    | UserRow
    | undefined

  if (!userRow) {
    clearSession(authDb)
    currentUser = null
    return null
  }

  const resolvedDir = resolveDataDir(dataDir)
  const dbPath = getUserDbPath(resolvedDir, userRow.db_filename)
  openUserDatabase(dbPath)
  currentUser = rowToAuthUser(userRow)
  return currentUser
}

export function registerUser(
  input: RegisterInput,
  dataDir?: string,
  authDb: Database.Database = getAuthDatabase()
): AuthResult {
  const username = input.username?.trim() ?? ''
  const password = input.password ?? ''
  const rawDisplayName = input.displayName?.trim() || username

  if (!USERNAME_PATTERN.test(username)) {
    throw new Error(
      'Username must be 3–32 characters and contain only letters, numbers, dots, hyphens, or underscores.'
    )
  }

  if (rawDisplayName.length === 0 || rawDisplayName.length > MAX_DISPLAY_NAME_LENGTH) {
    throw new Error(`Display name must be between 1 and ${MAX_DISPLAY_NAME_LENGTH} characters.`)
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`)
  }

  const existing = authDb
    .prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE')
    .get(username) as { id: string } | undefined

  if (existing) {
    throw new Error('Username is already taken.')
  }

  const id = randomUUID()
  const dbFilename = `${id}.db`
  const { hash, salt } = hashPassword(password)
  const now = new Date().toISOString()

  authDb
    .prepare(
      `INSERT INTO users (
        id, username, display_name, password_hash, password_salt, db_filename, created_at, updated_at
      ) VALUES (
        @id, @username, @display_name, @password_hash, @password_salt, @db_filename, @created_at, @updated_at
      )`
    )
    .run({
      id,
      username,
      display_name: rawDisplayName,
      password_hash: hash,
      password_salt: salt,
      db_filename: dbFilename,
      created_at: now,
      updated_at: now
    })

  const resolvedDir = resolveDataDir(dataDir)
  const userDbPath = getUserDbPath(resolvedDir, dbFilename)

  openUserDatabase(userDbPath)
  saveSession(authDb, id)

  const user: AuthUser = {
    id,
    username,
    displayName: rawDisplayName,
    createdAt: now
  }
  currentUser = user

  return { user }
}

export function loginUser(
  input: LoginInput,
  dataDir?: string,
  authDb: Database.Database = getAuthDatabase()
): AuthResult {
  const username = input.username?.trim() ?? ''
  const password = input.password ?? ''

  if (!username || !password) {
    throw new Error('Username and password are required.')
  }

  const userRow = authDb
    .prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE')
    .get(username) as UserRow | undefined

  if (!userRow || !verifyPassword(password, userRow.password_salt, userRow.password_hash)) {
    throw new Error('Invalid username or password.')
  }

  const resolvedDir = resolveDataDir(dataDir)
  const userDbPath = getUserDbPath(resolvedDir, userRow.db_filename)
  openUserDatabase(userDbPath)
  saveSession(authDb, userRow.id)

  const user = rowToAuthUser(userRow)
  currentUser = user

  return { user }
}

export function logoutUser(authDb: Database.Database = getAuthDatabase()): void {
  clearSession(authDb)
  closeDatabase()
  currentUser = null
}

export function updateUserProfile(
  input: UpdateProfileInput,
  authDb: Database.Database = getAuthDatabase()
): AuthUser {
  if (!currentUser) {
    throw new Error('Authentication required. Please log in first.')
  }

  const displayName = input?.displayName?.trim() ?? ''
  if (displayName.length === 0 || displayName.length > MAX_DISPLAY_NAME_LENGTH) {
    throw new Error(`Display name must be between 1 and ${MAX_DISPLAY_NAME_LENGTH} characters.`)
  }

  const now = new Date().toISOString()
  const info = authDb
    .prepare('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?')
    .run(displayName, now, currentUser.id)

  if (info.changes === 0) {
    throw new Error('User account not found.')
  }

  currentUser = {
    ...currentUser,
    displayName
  }

  return currentUser
}

export function changeUserPassword(
  input: ChangePasswordInput,
  authDb: Database.Database = getAuthDatabase()
): void {
  if (!currentUser) {
    throw new Error('Authentication required. Please log in first.')
  }

  const currentPassword = input?.currentPassword ?? ''
  const newPassword = input?.newPassword ?? ''

  if (!currentPassword) {
    throw new Error('Current password is required.')
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`)
  }

  if (newPassword === currentPassword) {
    throw new Error('New password must be different from your current password.')
  }

  const userRow = authDb.prepare('SELECT * FROM users WHERE id = ?').get(currentUser.id) as
    | UserRow
    | undefined

  if (!userRow) {
    throw new Error('User account not found.')
  }

  if (!verifyPassword(currentPassword, userRow.password_salt, userRow.password_hash)) {
    throw new Error('Current password is incorrect.')
  }

  const { hash, salt } = hashPassword(newPassword)
  const now = new Date().toISOString()
  authDb
    .prepare('UPDATE users SET password_hash = ?, password_salt = ?, updated_at = ? WHERE id = ?')
    .run(hash, salt, now, currentUser.id)
}
