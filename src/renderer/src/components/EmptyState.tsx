import React from 'react'
import { ArchiveIcon, PlusIcon, Sprout, Sparkles } from './Icons'

interface EmptyStateProps {
  mode?: 'active' | 'archived'
  searchQuery: string
  hasActiveFilters?: boolean
  onReset: () => void
  onOpenAddModal: () => void
  onSwitchToActive?: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  mode = 'active',
  searchQuery,
  hasActiveFilters = Boolean(searchQuery),
  onReset,
  onOpenAddModal,
  onSwitchToActive
}) => {
  if (mode === 'archived') {
    const showFilterReset = Boolean(searchQuery) || hasActiveFilters

    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white border-2 border-[#121212] rounded-3xl shadow-[4px_4px_0px_#121212] my-6">
        <div className="relative mb-4">
          <div className="w-20 h-20 rounded-full border-2 border-[#121212] bg-[#C7B8F5] flex items-center justify-center shadow-[3px_3px_0px_#121212] select-none">
            <ArchiveIcon className="w-9 h-9 text-[#121212]" />
          </div>
          <div className="absolute -top-1 -right-2 w-7 h-7 rounded-full bg-white border-2 border-[#121212] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212]">
            <Sparkles className="w-3.5 h-3.5 text-[#121212]" />
          </div>
        </div>

        <h3 className="text-xl font-bold font-display text-[#121212] mb-1">
          {showFilterReset
            ? searchQuery
              ? `No archived habits matching "${searchQuery}"`
              : 'No archived habits in this category'
            : 'Your archive is empty'}
        </h3>
        <p className="text-xs sm:text-sm text-[#5C5C66] max-w-sm mb-5 font-medium">
          {showFilterReset
            ? 'Try adjusting your search or clear your filters to view all archived habits.'
            : 'Archive habits you want to pause without losing their heatmap, streaks, or milestones.'}
        </p>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          {showFilterReset ? (
            <button
              type="button"
              onClick={onReset}
              className="px-4 py-2 rounded-xl border-2 border-[#121212] bg-[#F8F5EC] text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              Clear Filters
            </button>
          ) : (
            onSwitchToActive && (
              <button
                type="button"
                onClick={onSwitchToActive}
                className="px-4 py-2 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] transition-all cursor-pointer"
              >
                Back to Active Habits
              </button>
            )
          )}
        </div>
      </div>
    )
  }

  const showFilterReset = Boolean(searchQuery) || hasActiveFilters

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white border-2 border-[#121212] rounded-3xl shadow-[4px_4px_0px_#121212] my-6">
      {/* Whimsical Mascot Sticker */}
      <div className="relative mb-4">
        <div className="w-20 h-20 rounded-full border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[3px_3px_0px_#121212] select-none">
          <Sprout className="w-10 h-10 text-[#121212]" />
        </div>
        <div className="absolute -top-1 -right-2 w-7 h-7 rounded-full bg-white border-2 border-[#121212] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212]">
          <Sparkles className="w-3.5 h-3.5 text-[#121212]" />
        </div>
      </div>

      <h3 className="text-xl font-bold font-display text-[#121212] mb-1">
        {searchQuery
          ? `No habits matching "${searchQuery}"`
          : hasActiveFilters
            ? 'No habits in this category yet'
            : 'No habits here yet!'}
      </h3>
      <p className="text-xs sm:text-sm text-[#5C5C66] max-w-sm mb-5 font-medium">
        {searchQuery || hasActiveFilters
          ? 'Try checking for typos or clear your filters to see your full routine.'
          : 'Start building your streak today by adding your first daily habit routine.'}
      </p>

      <div className="flex items-center gap-3 flex-wrap justify-center">
        {showFilterReset && (
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 rounded-xl border-2 border-[#121212] bg-[#F8F5EC] text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            Clear Filters
          </button>
        )}
        <button
          type="button"
          onClick={onOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] transition-all cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Create New Habit</span>
        </button>
      </div>
    </div>
  )
}
