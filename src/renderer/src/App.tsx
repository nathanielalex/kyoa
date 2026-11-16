import React, { useState, useMemo } from 'react'
import { Habit, FilterTab } from './types/habit'
import { INITIAL_HABITS } from './data/mockHabits'
import { Navbar } from './components/Navbar'
import { HeroStats } from './components/HeroStats'
import { HabitCard } from './components/HabitCard'
import { AddHabitModal } from './components/AddHabitModal'
import { EmptyState } from './components/EmptyState'
import { HabitDetailPlaceholder } from './components/HabitDetailPlaceholder'
import { PlusIcon, SparkleIcon } from './components/Icons'

const FILTER_TABS: FilterTab[] = ['All', 'Fitness', 'Coding', 'Mindfulness', 'Productivity']

export default function App(): React.JSX.Element {
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<FilterTab>('All')
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string): void => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }

  // Filtered habits according to search and active tab
  const filteredHabits = useMemo(() => {
    return habits.filter((habit) => {
      const matchesSearch =
        habit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        habit.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (habit.description && habit.description.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesCategory =
        activeCategory === 'All' || habit.category.toLowerCase() === activeCategory.toLowerCase()

      return matchesSearch && matchesCategory
    })
  }, [habits, searchQuery, activeCategory])

  // Aggregate statistics
  const bestStreak = useMemo(() => {
    return Math.max(...habits.map((h) => h.streak), 0)
  }, [habits])

  const completedCount = useMemo(() => {
    return habits.filter((h) => h.completedToday).length
  }, [habits])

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

  // When card is clicked -> Go to habit's detail page
  const handleSelectHabit = (habit: Habit): void => {
    setSelectedHabit(habit)
  }

  return (
    <div className="min-h-screen bg-[#F8F5EC] text-[#121212] px-4 sm:px-6 md:px-8 py-6 max-w-6xl mx-auto flex flex-col justify-between">
      <div>
        {/* Navigation / Header */}
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAddModal={() => setIsAddModalOpen(true)}
        />

        {/* View Switch: Detail View Placeholder vs. Main Home View */}
        {selectedHabit ? (
          <HabitDetailPlaceholder
            habit={habits.find((h) => h.id === selectedHabit.id) || selectedHabit}
            onBack={() => setSelectedHabit(null)}
            onToggleComplete={handleToggleComplete}
          />
        ) : (
          <main className="space-y-6">
            {/* Top Stat Highlight Cards (Matching 20K / 18K in Reference) */}
            <HeroStats
              bestStreak={bestStreak}
              completedCount={completedCount}
              totalCount={habits.length}
            />

            {/* Section Controls: Filter Tabs & Habit Count */}
            <section className="pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-[#121212]/10">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl sm:text-2xl font-black font-display tracking-tight text-[#121212]">
                    Today's Habits
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFD15C] text-[#121212] font-extrabold text-xs border border-[#121212] shadow-[1.5px_1.5px_0px_#121212]">
                    {filteredHabits.length}
                  </span>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                  {FILTER_TABS.map((tab) => {
                    const isActive = activeCategory === tab
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveCategory(tab)}
                        className={`px-3 py-1.5 rounded-xl border-2 border-[#121212] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#121212] text-white shadow-[2px_2px_0px_#8DB5F5]'
                            : 'bg-white text-[#5C5C66] hover:text-[#121212] hover:bg-[#F2EDE0] shadow-[1.5px_1.5px_0px_#121212]'
                        }`}
                      >
                        {tab}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Habit Cards Grid / List */}
              {filteredHabits.length > 0 ? (
                <div className="grid grid-cols-1 gap-3.5 mt-4">
                  {filteredHabits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      onSelect={handleSelectHabit}
                      onToggleComplete={handleToggleComplete}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  searchQuery={searchQuery}
                  onReset={() => {
                    setSearchQuery('')
                    setActiveCategory('All')
                  }}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                />
              )}
            </section>
          </main>
        )}
      </div>

      {/* Footer Note */}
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

      {/* Floating Add Habit Button for Mobile */}
      {!selectedHabit && (
        <div className="fixed bottom-6 right-6 md:hidden z-40">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="w-14 h-14 rounded-full bg-[#FFD15C] border-2 border-[#121212] shadow-[4px_4px_0px_#121212] flex items-center justify-center text-[#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] cursor-pointer"
            title="Add Habit"
          >
            <PlusIcon className="w-6 h-6" />
          </button>
        </div>
      )}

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
  )
}
