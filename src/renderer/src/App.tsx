import React, { useCallback, useEffect, useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthResult, AuthUser, CreateHabitInput, Habit } from './types/habit'
import { getLocalDateString } from './utils/schedule'
import { Navbar } from './components/Navbar'
import { AddHabitModal } from './components/AddHabitModal'
import { SparkleIcon } from './components/Icons'
import { HomePage, HabitDetailPage, LoginPage } from './pages'

export default function App(): React.JSX.Element {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [authInitialized, setAuthInitialized] = useState(false)
  const [hasUsers, setHasUsers] = useState(false)
  const [hasLegacyData, setHasLegacyData] = useState(false)

  const [habits, setHabits] = useState<Habit[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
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
          setHasLegacyData(session.hasLegacyData)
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
      setSearchQuery('')
      setIsAddModalOpen(false)
      setHasUsers(true)
      setHasLegacyData(false)
      setCurrentUser(result.user)

      if (result.migratedLegacyData) {
        showToast(`Welcome, ${result.user.displayName}! Existing habits migrated.`)
      } else {
        showToast(`Welcome, ${result.user.displayName}!`)
      }
    },
    [showToast]
  )

  const handleLogout = useCallback(async (): Promise<void> => {
    try {
      await window.api.auth.logout()
      window.location.hash = '#/'
      setCurrentUser(null)
      setHabits([])
      setSearchQuery('')
      setIsAddModalOpen(false)
      setHasUsers(true)
      setHasLegacyData(false)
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

  // Add new habit
  const handleAddHabit = async (input: CreateHabitInput): Promise<void> => {
    try {
      const today = getLocalDateString()
      const created = await window.api.habits.create(input, today)
      setHabits((prev) => [created, ...prev])
      showToast(`Created "${created.title}" routine!`)
    } catch (error) {
      console.error('Failed to create habit:', error)
      showToast('Failed to create habit.')
    }
  }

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
        <LoginPage
          hasUsers={hasUsers}
          hasLegacyData={hasLegacyData}
          onAuthSuccess={handleAuthSuccess}
        />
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
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenAddModal={() => setIsAddModalOpen(true)}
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
                    searchQuery={searchQuery}
                    onClearSearch={() => setSearchQuery('')}
                    onToggleComplete={(id, e) => void handleToggleComplete(id, e)}
                    onOpenAddModal={() => setIsAddModalOpen(true)}
                  />
                }
              />
              <Route
                path="/habits/:id"
                element={
                  <HabitDetailPage
                    habits={habits}
                    onHabitUpdated={handleHabitUpdated}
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

        {/* Interactive Add Habit Modal */}
        <AddHabitModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddHabit={(input) => void handleAddHabit(input)}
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
