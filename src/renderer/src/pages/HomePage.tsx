import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { HOME_CATEGORIES } from '@shared/settings'
import { AppSettings, FilterTab, Habit, HeroStatsSummary } from '../types/habit'
import { getLocalDateString } from '../utils/schedule'
import { HeroStats } from '../components/HeroStats'
import { HabitCard } from '../components/HabitCard'
import { EmptyState } from '../components/EmptyState'
import { ArchiveIcon, PlusIcon, SearchIcon } from '../components/Icons'

const FILTER_TABS: readonly FilterTab[] = HOME_CATEGORIES

type HabitListView = 'active' | 'archived'

function getInitialViewFromState(state: unknown): HabitListView | null {
  if (state && typeof state === 'object' && 'initialView' in state) {
    const candidate = (state as { initialView?: unknown }).initialView
    if (candidate === 'active' || candidate === 'archived') {
      return candidate
    }
  }
  return null
}

export interface HomePageProps {
  habits: Habit[]
  settings: AppSettings
  restoringHabitId: string | null
  onToggleComplete: (id: string, e: React.MouseEvent) => void
  onOpenAddModal: () => void
  onEditHabitRequest: (habit: Habit) => void
  onArchiveHabitRequest: (habit: Habit) => void
  onRestoreHabit: (habit: Habit) => void
  onDeleteHabitRequest: (habit: Habit) => void
}

export const HomePage: React.FC<HomePageProps> = ({
  habits,
  settings,
  restoringHabitId,
  onToggleComplete,
  onOpenAddModal,
  onEditHabitRequest,
  onArchiveHabitRequest,
  onRestoreHabit,
  onDeleteHabitRequest
}) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [listView, setListView] = useState<HabitListView>(
    () => getInitialViewFromState(location.state) ?? 'active'
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<FilterTab>(settings.defaultHomeCategory)
  const [heroStats, setHeroStats] = useState<HeroStatsSummary | null>(null)
  const [isStatsLoading, setIsStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState<string | null>(null)
  const habitsSectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const requestedView = getInitialViewFromState(location.state)
    if (requestedView) {
      setListView(requestedView)
    }
  }, [location.state])

  useEffect(() => {
    setActiveCategory(settings.defaultHomeCategory)
  }, [settings.defaultHomeCategory])

  const loadHeroStats = useCallback(async (shouldIgnore?: () => boolean): Promise<void> => {
    setIsStatsLoading(true)
    setStatsError(null)
    try {
      const summary = await window.api.stats.getHeroSummary(getLocalDateString())
      if (shouldIgnore?.()) return
      setHeroStats(summary)
    } catch (error) {
      console.error('Failed to load hero stats:', error)
      if (shouldIgnore?.()) return
      setStatsError('Could not load habit stats.')
    } finally {
      if (!shouldIgnore?.()) {
        setIsStatsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    let isCancelled = false
    void loadHeroStats(() => isCancelled)
    return () => {
      isCancelled = true
    }
  }, [habits, loadHeroStats])

  const activeHabits = useMemo(() => habits.filter((h) => !h.isArchived), [habits])
  const archivedHabits = useMemo(() => habits.filter((h) => h.isArchived), [habits])
  const scopedHabits = listView === 'archived' ? archivedHabits : activeHabits

  // Filtered habits according to search and active tab
  const filteredHabits = useMemo(() => {
    return scopedHabits.filter((habit) => {
      const matchesSearch =
        habit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        habit.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (habit.description && habit.description.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesCategory =
        activeCategory === 'All' || habit.category.toLowerCase() === activeCategory.toLowerCase()

      return matchesSearch && matchesCategory
    })
  }, [scopedHabits, searchQuery, activeCategory])

  const handleSelectHabit = (habit: Habit): void => {
    navigate(`/habits/${habit.id}`, { state: { fromView: listView } })
  }

  const handleResetFilters = (): void => {
    setSearchQuery('')
    setActiveCategory('All')
  }

  const handleViewTodayHabits = (): void => {
    setListView('active')
    if (searchQuery || activeCategory !== 'All') {
      handleResetFilters()
    }
    habitsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const hasActiveFilters = Boolean(searchQuery) || activeCategory !== 'All'

  return (
    <main className="space-y-6 animate-in fade-in duration-150">
      {/* Top Stat Highlight Cards */}
      <HeroStats
        stats={heroStats}
        isLoading={isStatsLoading}
        error={statsError}
        onRetry={() => void loadHeroStats()}
        onSelectTopHabit={(habitId) => navigate(`/habits/${habitId}`)}
        onViewTodayHabits={handleViewTodayHabits}
      />

      {/* Section Controls: Active/Archived Toggle, Filter Tabs & Habit Count */}
      <section ref={habitsSectionRef} className="pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-black font-display tracking-tight text-[#121212]">
              {listView === 'archived' ? 'Archived Habits' : "Today's Habits"}
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[#121212] font-extrabold text-xs border border-[#121212] shadow-[1.5px_1.5px_0px_#121212] ${
                listView === 'archived' ? 'bg-[#C7B8F5]' : 'bg-[#FFD15C]'
              }`}
            >
              {filteredHabits.length}
            </span>
          </div>

          {/* Active / Archived Segmented Toggle */}
          <div className="flex items-center gap-1 bg-[#F2EDE0] p-1 rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] self-start sm:self-auto">
            <button
              type="button"
              aria-pressed={listView === 'active'}
              onClick={() => setListView('active')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                listView === 'active'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#5C5C66] hover:text-[#121212]'
              }`}
            >
              <span>Active</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  listView === 'active'
                    ? 'bg-[#FFD15C] text-[#121212]'
                    : 'bg-white text-[#121212] border border-[#121212]/30'
                }`}
              >
                {activeHabits.length}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={listView === 'archived'}
              onClick={() => setListView('archived')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                listView === 'archived'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#5C5C66] hover:text-[#121212]'
              }`}
            >
              <ArchiveIcon className="w-3.5 h-3.5" />
              <span>Archived</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  listView === 'archived'
                    ? 'bg-[#C7B8F5] text-[#121212]'
                    : 'bg-white text-[#121212] border border-[#121212]/30'
                }`}
              >
                {archivedHabits.length}
              </span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 pr-1 scrollbar-none">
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

        {/* Search Bar */}
        <div className="mt-3 w-full relative flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] focus-within:shadow-[4px_4px_0px_#121212] transition-all overflow-hidden">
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
            placeholder={
              listView === 'archived'
                ? 'Search archived habits...'
                : 'Search habits (e.g. gym, leetcode, run)...'
            }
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

        {/* Contextual Info Strip for Archived View */}
        {listView === 'archived' && archivedHabits.length > 0 && (
          <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-[#C7B8F5]/25 border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex items-center gap-2 text-xs font-bold text-[#121212]">
            <ArchiveIcon className="w-4 h-4 shrink-0" />
            <span>
              Archived habits are paused and excluded from today&apos;s stats. Click any card to
              inspect its history, or restore it to resume tracking.
            </span>
          </div>
        )}

        {/* Habit Cards Grid / List */}
        {filteredHabits.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 mt-4">
            {filteredHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                weekStartDay={settings.weekStartDay}
                showWeeklyDots={settings.showWeeklyDots}
                heatmapTheme={settings.heatmapTheme}
                isRestoring={restoringHabitId === habit.id}
                onSelect={handleSelectHabit}
                onToggleComplete={onToggleComplete}
                onEditRequest={onEditHabitRequest}
                onArchiveRequest={onArchiveHabitRequest}
                onRestoreRequest={onRestoreHabit}
                onDeleteRequest={onDeleteHabitRequest}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            mode={listView}
            searchQuery={searchQuery}
            hasActiveFilters={hasActiveFilters}
            onReset={handleResetFilters}
            onOpenAddModal={onOpenAddModal}
            onSwitchToActive={() => {
              setListView('active')
              handleResetFilters()
            }}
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
