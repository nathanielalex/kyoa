import React, { useCallback, useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { DEFAULT_APP_SETTINGS, parseAppSettings } from '@shared/settings'
import {
  AppSettingKey,
  AppSettings,
  AuthResult,
  AuthUser,
  CreateHabitInput,
  Habit,
  UpdateHabitInput
} from './types/habit'
import { getLocalDateString } from './utils/schedule'
import { Navbar } from './components/Navbar'
import { HabitFormModal } from './components/HabitFormModal'
import { DeleteHabitModal } from './components/DeleteHabitModal'
import { ArchiveHabitModal } from './components/ArchiveHabitModal'
import { Toast, ToastVariant } from './components/Toast'
import { HomePage, HabitDetailPage, MilestonesPage, LoginPage, SettingsPage } from './pages'

const TOAST_VISIBLE_MS = 3000
const TOAST_EXIT_MS = 200

export default function App(): React.JSX.Element {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [authInitialized, setAuthInitialized] = useState(false)
  const [hasUsers, setHasUsers] = useState(false)

  const [habits, setHabits] = useState<Habit[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS)
  const settingsRef = useRef<AppSettings>(DEFAULT_APP_SETTINGS)
  const [isSettingsLoading, setIsSettingsLoading] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null)
  const [isSavingHabit, setIsSavingHabit] = useState(false)
  const [formSubmitError, setFormSubmitError] = useState<string | null>(null)
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null)
  const [isDeletingHabit, setIsDeletingHabit] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const onAfterDeleteRef = useRef<(() => void) | undefined>(undefined)
  const [habitToArchive, setHabitToArchive] = useState<Habit | null>(null)
  const [isArchivingHabit, setIsArchivingHabit] = useState(false)
  const [archiveError, setArchiveError] = useState<string | null>(null)
  const [restoringHabitId, setRestoringHabitId] = useState<string | null>(null)
  const [toast, setToast] = useState<{
    id: number
    message: string
    variant: ToastVariant
    isExiting: boolean
  } | null>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastExitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastIdRef = useRef(0)

  const showToast = useCallback((msg: string, variant: ToastVariant = 'default'): void => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
      toastTimerRef.current = null
    }
    if (toastExitTimerRef.current) {
      clearTimeout(toastExitTimerRef.current)
      toastExitTimerRef.current = null
    }
    toastIdRef.current += 1
    const currentToastId = toastIdRef.current
    setToast({ id: currentToastId, message: msg, variant, isExiting: false })
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null
      setToast((prev) =>
        prev && prev.id === currentToastId ? { ...prev, isExiting: true } : prev
      )
      toastExitTimerRef.current = setTimeout(() => {
        toastExitTimerRef.current = null
        setToast((prev) => (prev && prev.id === currentToastId ? null : prev))
      }, TOAST_EXIT_MS)
    }, TOAST_VISIBLE_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current)
      }
      if (toastExitTimerRef.current) {
        clearTimeout(toastExitTimerRef.current)
      }
    }
  }, [])

  // Restore active auth session on startup
  useEffect(() => {
    let isMounted = true

    const initSession = async (): Promise<void> => {
      try {
        const session = await window.api.auth.getSession()
        if (isMounted) {
          setCurrentUser(session.user)
          setHasUsers(session.hasUsers)
        }
      } catch (error) {
        console.error('Failed to restore session:', error)
      } finally {
        if (isMounted) {
          setAuthInitialized(true)
        }
      }
    }

    void initSession()

    return () => {
      isMounted = false
    }
  }, [])

  // Keep settingsRef synchronized with settings state
  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  // Load persisted habits and settings whenever the authenticated user changes
  const loadSettings = useCallback(async (shouldIgnore?: () => boolean): Promise<void> => {
    setIsSettingsLoading(true)
    setSettingsError(null)
    try {
      const raw = await window.api.settings.getAll()
      if (shouldIgnore?.()) return
      const parsed = parseAppSettings(raw)
      settingsRef.current = parsed
      setSettings(parsed)
    } catch (error) {
      console.error('Failed to load settings:', error)
      if (shouldIgnore?.()) return
      setSettingsError('Could not load saved preferences. Using defaults for now.')
    } finally {
      if (!shouldIgnore?.()) {
        setIsSettingsLoading(false)
      }
    }
  }, [])

  const reloadHabits = useCallback(async (): Promise<void> => {
    try {
      const today = getLocalDateString()
      const loaded = await window.api.habits.list({ includeArchived: true, todayDate: today })
      setHabits(loaded)
    } catch (error) {
      console.error('Failed to reload habits:', error)
    }
  }, [])

  useEffect(() => {
    if (!currentUser) {
      setHabits([])
      setIsLoading(false)
      setSettings(DEFAULT_APP_SETTINGS)
      settingsRef.current = DEFAULT_APP_SETTINGS
      setIsSettingsLoading(false)
      setSettingsError(null)
      return
    }

    let isMounted = true
    setIsLoading(true)

    const loadUserWorkspace = async (): Promise<void> => {
      await loadSettings(() => !isMounted)
      try {
        const today = getLocalDateString()
        const loaded = await window.api.habits.list({ includeArchived: true, todayDate: today })
        if (isMounted) {
          setHabits(loaded)
        }
      } catch (error) {
        console.error('Failed to load habits:', error)
        if (isMounted) {
          showToast('Could not load saved habits.', 'error')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadUserWorkspace()

    return () => {
      isMounted = false
    }
  }, [currentUser, loadSettings, showToast])

  const handleAuthSuccess = useCallback(
    (result: AuthResult): void => {
      window.location.hash = '#/'
      setIsFormModalOpen(false)
      setHabitToEdit(null)
      setFormSubmitError(null)
      setHabitToDelete(null)
      setDeleteError(null)
      onAfterDeleteRef.current = undefined
      setHabitToArchive(null)
      setArchiveError(null)
      setRestoringHabitId(null)
      setHasUsers(true)
      setCurrentUser(result.user)
      showToast(`Welcome, ${result.user.displayName}!`)
    },
    [showToast]
  )

  const handleLogout = useCallback(async (): Promise<void> => {
    try {
      await window.api.auth.logout()
      window.location.hash = '#/'
      setCurrentUser(null)
      setHabits([])
      setSettings(DEFAULT_APP_SETTINGS)
      settingsRef.current = DEFAULT_APP_SETTINGS
      setIsSettingsLoading(false)
      setSettingsError(null)
      setIsFormModalOpen(false)
      setHabitToEdit(null)
      setFormSubmitError(null)
      setHabitToDelete(null)
      setDeleteError(null)
      onAfterDeleteRef.current = undefined
      setHabitToArchive(null)
      setArchiveError(null)
      setRestoringHabitId(null)
      setHasUsers(true)
      showToast('Signed out successfully.')
    } catch (error) {
      console.error('Failed to sign out:', error)
      showToast('Failed to sign out.', 'error')
    }
  }, [showToast])

  const handleUpdateSetting = useCallback(
    async <K extends AppSettingKey>(key: K, value: AppSettings[K]): Promise<boolean> => {
      const prevValue = settingsRef.current[key]
      const optimisticNext = { ...settingsRef.current, [key]: value }
      settingsRef.current = optimisticNext
      setSettings(optimisticNext)

      try {
        await window.api.settings.set(key, value)
        if (key === 'weekStartDay') {
          await reloadHabits()
        }
        return true
      } catch (error) {
        console.error(`Failed to update setting "${key}":`, error)
        const rolledBack = { ...settingsRef.current, [key]: prevValue }
        settingsRef.current = rolledBack
        setSettings(rolledBack)
        showToast('Could not save preference. Please try again.', 'error')
        return false
      }
    },
    [reloadHabits, showToast]
  )

  const handleResetSettings = useCallback(async (): Promise<boolean> => {
    const prevWeekStart = settingsRef.current.weekStartDay
    try {
      await window.api.settings.reset()
      const defaults = { ...DEFAULT_APP_SETTINGS }
      settingsRef.current = defaults
      setSettings(defaults)
      setSettingsError(null)
      if (prevWeekStart !== defaults.weekStartDay) {
        await reloadHabits()
      }
      showToast('Preferences reset to defaults.')
      return true
    } catch (error) {
      console.error('Failed to reset settings:', error)
      showToast('Could not reset preferences. Please try again.', 'error')
      return false
    }
  }, [reloadHabits, showToast])

  const handleUserUpdated = useCallback(
    (updatedUser: AuthUser): void => {
      setCurrentUser(updatedUser)
      showToast(`Profile updated for ${updatedUser.displayName}!`)
    },
    [showToast]
  )

  // Sync a single updated habit into state
  const handleHabitUpdated = useCallback((updatedHabit: Habit): void => {
    setHabits((prev) => prev.map((h) => (h.id === updatedHabit.id ? updatedHabit : h)))
  }, [])

  // Toggle habit completion for today
  const handleToggleComplete = async (id: string, e: React.MouseEvent): Promise<void> => {
    e.stopPropagation() // Prevent triggering card navigation
    try {
      const today = getLocalDateString()
      const { habit: updatedHabit, completedToday } = await window.api.completions.toggleToday(
        id,
        today
      )
      handleHabitUpdated(updatedHabit)

      if (completedToday && settingsRef.current.showCompletionToasts) {
        showToast(`Awesome! "${updatedHabit.title}" completed for today!`)
      }
    } catch (error) {
      console.error('Failed to toggle habit completion:', error)
      showToast('Failed to update completion.', 'error')
    }
  }

  const handleOpenAddModal = useCallback((): void => {
    setHabitToEdit(null)
    setFormSubmitError(null)
    setIsFormModalOpen(true)
  }, [])

  const handleOpenEditModal = useCallback((habit: Habit): void => {
    setHabitToEdit(habit)
    setFormSubmitError(null)
    setIsFormModalOpen(true)
  }, [])

  const handleCloseFormModal = useCallback((): void => {
    if (isSavingHabit) return
    setIsFormModalOpen(false)
    setHabitToEdit(null)
    setFormSubmitError(null)
  }, [isSavingHabit])

  // Create or update a habit via IPC
  const handleSaveHabit = useCallback(
    async (input: CreateHabitInput, existingHabitId?: string): Promise<void> => {
      setIsSavingHabit(true)
      setFormSubmitError(null)
      try {
        const today = getLocalDateString()
        if (existingHabitId) {
          const updatePayload: UpdateHabitInput = {
            title: input.title,
            category: input.category,
            frequency: input.frequency,
            color: input.color,
            iconName: input.iconName,
            description: input.description ?? ''
          }
          const updated = await window.api.habits.update(existingHabitId, updatePayload, today)
          handleHabitUpdated(updated)
          setIsFormModalOpen(false)
          setHabitToEdit(null)
          showToast(`Updated "${updated.title}"!`)
        } else {
          const created = await window.api.habits.create(input, today)
          setHabits((prev) => [created, ...prev])
          setIsFormModalOpen(false)
          setHabitToEdit(null)
          showToast(`Created "${created.title}" routine!`)
        }
      } catch (error) {
        console.error('Failed to save habit:', error)
        setFormSubmitError(
          existingHabitId
            ? 'Could not save habit changes. Please try again.'
            : 'Could not create habit. Please try again.'
        )
      } finally {
        setIsSavingHabit(false)
      }
    },
    [handleHabitUpdated, showToast]
  )

  // Open delete confirmation modal
  const handleRequestDeleteHabit = useCallback((habit: Habit, onDeleted?: () => void): void => {
    setDeleteError(null)
    onAfterDeleteRef.current = onDeleted
    setHabitToDelete(habit)
  }, [])

  // Close delete confirmation modal
  const handleCloseDeleteModal = useCallback((): void => {
    if (isDeletingHabit) return
    setHabitToDelete(null)
    setDeleteError(null)
    onAfterDeleteRef.current = undefined
  }, [isDeletingHabit])

  // Permanently delete habit via IPC
  const handleConfirmDeleteHabit = useCallback(
    async (habit: Habit): Promise<void> => {
      setIsDeletingHabit(true)
      setDeleteError(null)
      try {
        await window.api.habits.delete(habit.id)
        const onAfterDelete = onAfterDeleteRef.current
        onAfterDeleteRef.current = undefined
        setHabitToDelete(null)
        setHabits((prev) => prev.filter((h) => h.id !== habit.id))
        onAfterDelete?.()
        showToast(`Deleted "${habit.title}".`)
      } catch (error) {
        console.error('Failed to delete habit:', error)
        setDeleteError('Could not delete this habit. Please try again.')
      } finally {
        setIsDeletingHabit(false)
      }
    },
    [showToast]
  )

  // Open archive confirmation modal
  const handleRequestArchiveHabit = useCallback((habit: Habit): void => {
    setArchiveError(null)
    setHabitToArchive(habit)
  }, [])

  // Close archive confirmation modal
  const handleCloseArchiveModal = useCallback((): void => {
    if (isArchivingHabit) return
    setHabitToArchive(null)
    setArchiveError(null)
  }, [isArchivingHabit])

  // Archive habit via IPC
  const handleConfirmArchiveHabit = useCallback(
    async (habit: Habit): Promise<void> => {
      setIsArchivingHabit(true)
      setArchiveError(null)
      try {
        const updated = await window.api.habits.setArchived(habit.id, true, getLocalDateString())
        handleHabitUpdated(updated)
        setHabitToArchive(null)
        showToast(`Archived "${updated.title}".`)
      } catch (error) {
        console.error('Failed to archive habit:', error)
        setArchiveError('Could not archive this habit. Please try again.')
      } finally {
        setIsArchivingHabit(false)
      }
    },
    [handleHabitUpdated, showToast]
  )

  // Restore archived habit via IPC
  const handleRestoreHabit = useCallback(
    async (habit: Habit): Promise<void> => {
      if (restoringHabitId) return
      setRestoringHabitId(habit.id)
      try {
        const updated = await window.api.habits.setArchived(habit.id, false, getLocalDateString())
        handleHabitUpdated(updated)
        showToast(`Restored "${updated.title}" to active habits.`)
      } catch (error) {
        console.error('Failed to restore habit:', error)
        showToast('Could not restore this habit. Please try again.', 'error')
      } finally {
        setRestoringHabitId(null)
      }
    },
    [handleHabitUpdated, restoringHabitId, showToast]
  )

  if (!authInitialized) {
    return (
      <div className="min-h-screen bg-[#F8F5EC] text-[#121212] flex items-center justify-center">
        <div className="text-sm font-bold text-[#5C5C66]">Loading Kyoa...</div>
      </div>
    )
  }

  if (!currentUser) {
    return (
      <>
        <LoginPage hasUsers={hasUsers} onAuthSuccess={handleAuthSuccess} />
        {toast && (
          <Toast
            key={toast.id}
            message={toast.message}
            variant={toast.variant}
            isExiting={toast.isExiting}
          />
        )}
      </>
    )
  }

  return (
    <HashRouter key={currentUser.id}>
      <div className="min-h-screen bg-[#F8F5EC] text-[#121212] px-4 sm:px-6 md:px-8 py-6 max-w-6xl mx-auto flex flex-col justify-between">
        <div>
          {/* Header Navigation */}
          <Navbar
            user={currentUser}
            onOpenAddModal={handleOpenAddModal}
            onLogout={() => void handleLogout()}
          />

          {/* Central Route Switch */}
          {isLoading ? (
            <div className="py-20 text-center text-sm font-bold text-[#5C5C66]">
              Loading your routines...
            </div>
          ) : (
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    habits={habits}
                    settings={settings}
                    restoringHabitId={restoringHabitId}
                    onToggleComplete={(id, e) => void handleToggleComplete(id, e)}
                    onOpenAddModal={handleOpenAddModal}
                    onEditHabitRequest={handleOpenEditModal}
                    onArchiveHabitRequest={handleRequestArchiveHabit}
                    onRestoreHabit={(habit) => void handleRestoreHabit(habit)}
                    onDeleteHabitRequest={(habit) => handleRequestDeleteHabit(habit)}
                  />
                }
              />
              <Route
                path="/habits/:id"
                element={
                  <HabitDetailPage
                    habits={habits}
                    settings={settings}
                    restoringHabitId={restoringHabitId}
                    onHabitUpdated={handleHabitUpdated}
                    onEditHabitRequest={handleOpenEditModal}
                    onArchiveHabitRequest={handleRequestArchiveHabit}
                    onRestoreHabit={(habit) => void handleRestoreHabit(habit)}
                    onDeleteHabitRequest={handleRequestDeleteHabit}
                  />
                }
              />
              <Route
                path="/habits/:id/milestones"
                element={<MilestonesPage habits={habits} />}
              />
              <Route
                path="/settings"
                element={
                  <SettingsPage
                    user={currentUser}
                    settings={settings}
                    isLoading={isSettingsLoading}
                    loadError={settingsError}
                    onRetryLoad={() => void loadSettings()}
                    onUpdateSetting={handleUpdateSetting}
                    onResetSettings={handleResetSettings}
                    onUserUpdated={handleUserUpdated}
                    onLogout={() => void handleLogout()}
                  />
                }
              />
              {/* Catch-all unknown routes: redirect to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </div>

        {/* Global Footer */}
        <footer className="mt-12 pt-6 border-t-2 border-[#121212]/10 flex flex-col sm:flex-row items-center justify-between text-xs text-[#5C5C66] font-semibold gap-2">
          <div className="flex items-center gap-1.5">
            <span>Kyoa</span>
            <span>•</span>
            <span>Habit & Consistency Tracker</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#65C18C] border border-black" />
            <span>Neo-Brutalist Edition</span>
          </div>
        </footer>

        {/* Interactive Create / Edit Habit Modal */}
        <HabitFormModal
          isOpen={isFormModalOpen}
          habit={habitToEdit}
          isSubmitting={isSavingHabit}
          submitError={formSubmitError}
          onClose={handleCloseFormModal}
          onSubmit={(input, existingHabitId) => void handleSaveHabit(input, existingHabitId)}
        />

        {/* Delete Habit Confirmation Modal */}
        <DeleteHabitModal
          habit={habitToDelete}
          isDeleting={isDeletingHabit}
          error={deleteError}
          onClose={handleCloseDeleteModal}
          onConfirm={(habit) => void handleConfirmDeleteHabit(habit)}
        />

        {/* Archive Habit Confirmation Modal */}
        <ArchiveHabitModal
          habit={habitToArchive}
          isArchiving={isArchivingHabit}
          error={archiveError}
          onClose={handleCloseArchiveModal}
          onConfirm={(habit) => void handleConfirmArchiveHabit(habit)}
        />

        {/* Tactile Feedback Toast */}
        {toast && (
          <Toast
            key={toast.id}
            message={toast.message}
            variant={toast.variant}
            isExiting={toast.isExiting}
          />
        )}
      </div>
    </HashRouter>
  )
}
