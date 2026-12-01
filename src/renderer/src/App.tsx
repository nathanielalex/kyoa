import React, { useCallback, useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthResult, AuthUser, CreateHabitInput, Habit, UpdateHabitInput } from './types/habit'
import { getLocalDateString } from './utils/schedule'
import { Navbar } from './components/Navbar'
import { HabitFormModal } from './components/HabitFormModal'
import { DeleteHabitModal } from './components/DeleteHabitModal'
import { SparkleIcon } from './components/Icons'
import { HomePage, HabitDetailPage, MilestonesPage, LoginPage } from './pages'

export default function App(): React.JSX.Element {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [authInitialized, setAuthInitialized] = useState(false)
  const [hasUsers, setHasUsers] = useState(false)

  const [habits, setHabits] = useState<Habit[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null)
  const [isSavingHabit, setIsSavingHabit] = useState(false)
  const [formSubmitError, setFormSubmitError] = useState<string | null>(null)
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null)
  const [isDeletingHabit, setIsDeletingHabit] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const onAfterDeleteRef = useRef<(() => void) | undefined>(undefined)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = useCallback((msg: string): void => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 3000)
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

  // Load persisted habits whenever the authenticated user changes
  useEffect(() => {
    if (!currentUser) {
      setHabits([])
      setIsLoading(false)
      return
    }

    let isMounted = true
    setIsLoading(true)

    const loadHabits = async (): Promise<void> => {
      try {
        const today = getLocalDateString()
        const loaded = await window.api.habits.list({ todayDate: today })
        if (isMounted) {
          setHabits(loaded)
        }
      } catch (error) {
        console.error('Failed to load habits:', error)
        if (isMounted) {
          showToast('Could not load saved habits.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadHabits()

    return () => {
      isMounted = false
    }
  }, [currentUser, showToast])

  const handleAuthSuccess = useCallback(
    (result: AuthResult): void => {
      window.location.hash = '#/'
      setIsFormModalOpen(false)
      setHabitToEdit(null)
      setFormSubmitError(null)
      setHabitToDelete(null)
      setDeleteError(null)
      onAfterDeleteRef.current = undefined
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
      setIsFormModalOpen(false)
      setHabitToEdit(null)
      setFormSubmitError(null)
      setHabitToDelete(null)
      setDeleteError(null)
      onAfterDeleteRef.current = undefined
      setHasUsers(true)
      showToast('Signed out successfully.')
    } catch (error) {
      console.error('Failed to sign out:', error)
      showToast('Failed to sign out.')
    }
  }, [showToast])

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

      if (completedToday) {
        showToast(`Awesome! "${updatedHabit.title}" completed for today!`)
      }
    } catch (error) {
      console.error('Failed to toggle habit completion:', error)
      showToast('Failed to update completion.')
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
        {toastMessage && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
            <div className="px-4 py-2.5 bg-[#121212] text-white border-2 border-[#FFD15C] rounded-2xl shadow-[4px_4px_0px_#121212] text-xs sm:text-sm font-black flex items-center gap-2">
              <SparkleIcon className="w-4 h-4 text-[#FFD15C]" />
              <span>{toastMessage}</span>
            </div>
          </div>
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
                    onToggleComplete={(id, e) => void handleToggleComplete(id, e)}
                    onOpenAddModal={handleOpenAddModal}
                    onEditHabitRequest={handleOpenEditModal}
                    onDeleteHabitRequest={(habit) => handleRequestDeleteHabit(habit)}
                  />
                }
              />
              <Route
                path="/habits/:id"
                element={
                  <HabitDetailPage
                    habits={habits}
                    onHabitUpdated={handleHabitUpdated}
                    onEditHabitRequest={handleOpenEditModal}
                    onDeleteHabitRequest={handleRequestDeleteHabit}
                  />
                }
              />
              <Route
                path="/habits/:id/milestones"
                element={<MilestonesPage habits={habits} />}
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

        {/* Tactile Feedback Toast */}
        {toastMessage && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
            <div className="px-4 py-2.5 bg-[#121212] text-white border-2 border-[#FFD15C] rounded-2xl shadow-[4px_4px_0px_#121212] text-xs sm:text-sm font-black flex items-center gap-2">
              <SparkleIcon className="w-4 h-4 text-[#FFD15C]" />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}
      </div>
    </HashRouter>
  )
}
