import React, { useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Habit } from './types/habit'
import { INITIAL_HABITS } from './data/mockHabits'
import { Navbar } from './components/Navbar'
import { AddHabitModal } from './components/AddHabitModal'
import { SparkleIcon } from './components/Icons'
import { HomePage, HabitDetailPage } from './pages'

export default function App(): React.JSX.Element {
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string): void => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }

  // Toggle habit completion
  const handleToggleComplete = (id: string, e: React.MouseEvent): void => {
    e.stopPropagation() // Prevent triggering card navigation
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id === id) {
          const isNowDone = !habit.completedToday
          const newStreak = isNowDone ? habit.streak + 1 : Math.max(0, habit.streak - 1)
          const newLast7 = [...habit.last7Days]
          newLast7[newLast7.length - 1] = isNowDone

          if (isNowDone) {
            showToast(`Awesome! "${habit.title}" completed for today!`)
          }

          return {
            ...habit,
            completedToday: isNowDone,
            streak: newStreak,
            bestStreak: Math.max(habit.bestStreak, newStreak),
            last7Days: newLast7
          }
        }
        return habit
      })
    )
  }

  // Add new habit
  const handleAddHabit = (newHabit: Habit): void => {
    setHabits((prev) => [newHabit, ...prev])
    showToast(`Created "${newHabit.title}" routine!`)
  }

  return (
    <HashRouter>
      <div className="min-h-screen bg-[#F8F5EC] text-[#121212] px-4 sm:px-6 md:px-8 py-6 max-w-6xl mx-auto flex flex-col justify-between">
        <div>
          {/* Header Navigation */}
          <Navbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />

          {/* Central Route Switch */}
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  habits={habits}
                  searchQuery={searchQuery}
                  onClearSearch={() => setSearchQuery('')}
                  onToggleComplete={handleToggleComplete}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                />
              }
            />
            <Route
              path="/habits/:id"
              element={
                <HabitDetailPage
                  habits={habits}
                  onToggleComplete={handleToggleComplete}
                />
              }
            />
            {/* Catch-all unknown routes: redirect to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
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
          onAddHabit={handleAddHabit}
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
