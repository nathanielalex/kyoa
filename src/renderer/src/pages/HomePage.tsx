import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Habit, FilterTab } from '../types/habit'
import { HeroStats } from '../components/HeroStats'
import { HabitCard } from '../components/HabitCard'
import { EmptyState } from '../components/EmptyState'
import { PlusIcon, SearchIcon } from '../components/Icons'

const FILTER_TABS: FilterTab[] = ['All', 'Fitness', 'Coding', 'Mindfulness', 'Productivity']

export interface HomePageProps {
  habits: Habit[]
  onToggleComplete: (id: string, e: React.MouseEvent) => void
  onOpenAddModal: () => void
  onDeleteHabitRequest: (habit: Habit) => void
}

export const HomePage: React.FC<HomePageProps> = ({
  habits,
  onToggleComplete,
  onOpenAddModal,
  onDeleteHabitRequest
}) => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<FilterTab>('All')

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

  const handleSelectHabit = (habit: Habit): void => {
    navigate(`/habits/${habit.id}`)
  }

  const handleResetFilters = (): void => {
    setSearchQuery('')
    setActiveCategory('All')
  }

  return (
    <main className="space-y-6 animate-in fade-in duration-150">
      {/* Top Stat Highlight Cards */}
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
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pr-1 scrollbar-none">
            {FILTER_TABS.map((tab) => {
              const isActive = activeCategory === tab
              return (
                <button
                  key={tab}
                  type="button"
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

        {/* Search Bar */}
        <div className="mt-4 w-full relative flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] focus-within:shadow-[4px_4px_0px_#121212] transition-all overflow-hidden">
          <div className="w-10 self-stretch flex items-center justify-center bg-[#C7B8F5] border-r-2 border-[#121212] text-[#121212] shrink-0">
            <SearchIcon className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && searchQuery) {
                setSearchQuery('')
              }
            }}
            placeholder="Search habits (e.g. gym, leetcode, run)..."
            className="w-full px-3 py-2 text-sm bg-transparent text-[#121212] placeholder-[#8F8F99] font-medium outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mr-2 text-xs font-bold px-1.5 py-0.5 bg-[#F2EDE0] border border-[#121212] rounded text-[#5C5C66] hover:text-[#121212] cursor-pointer"
            >
              ESC
            </button>
          )}
        </div>

        {/* Habit Cards Grid / List */}
        {filteredHabits.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 mt-4">
            {filteredHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onSelect={handleSelectHabit}
                onToggleComplete={onToggleComplete}
                onDeleteRequest={onDeleteHabitRequest}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            onReset={handleResetFilters}
            onOpenAddModal={onOpenAddModal}
          />
        )}
      </section>

      {/* Floating Add Habit Button for Mobile */}
      <div className="fixed bottom-6 right-6 md:hidden z-40">
        <button
          type="button"
          onClick={onOpenAddModal}
          className="w-14 h-14 rounded-full bg-[#FFD15C] border-2 border-[#121212] shadow-[4px_4px_0px_#121212] flex items-center justify-center text-[#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] cursor-pointer"
          title="Add Habit"
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      </div>
    </main>
  )
}
