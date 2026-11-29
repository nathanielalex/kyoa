import React from 'react'
import { HeroStatsSummary } from '../types/habit'
import { AlertCircle, ArrowRightIcon, Clock, Flame, Heart, Sparkles, ThumbsUp, Zap } from './Icons'

export interface HeroStatsProps {
  stats: HeroStatsSummary | null
  isLoading: boolean
  error: string | null
  onRetry: () => void
  onSelectTopHabit: (habitId: string) => void
  onViewTodayHabits: () => void
}

export const HeroStats: React.FC<HeroStatsProps> = ({
  stats,
  isLoading,
  error,
  onRetry,
  onSelectTopHabit,
  onViewTodayHabits
}) => {
  if (isLoading && !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2" aria-busy="true">
        <div className="bg-[#8DB5F5] border-2 border-[#121212] rounded-2xl p-5 shadow-[4px_4px_0px_#121212] flex flex-col justify-between min-h-[150px]">
          <div className="space-y-2.5 animate-pulse">
            <div className="h-9 w-36 rounded-lg bg-[#121212]/15" />
            <div className="h-4 w-44 rounded-md bg-[#121212]/15" />
          </div>
          <div className="flex items-center justify-between mt-4 animate-pulse">
            <div className="h-7 w-28 rounded-lg bg-white/60 border-2 border-[#121212]/20" />
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-8 rounded-xl bg-white/60 border-2 border-[#121212]/20" />
              <div className="w-8 h-8 rounded-xl bg-white/60 border-2 border-[#121212]/20" />
            </div>
          </div>
        </div>

        <div className="bg-[#F36B4F] border-2 border-[#121212] rounded-2xl p-5 shadow-[4px_4px_0px_#121212] flex flex-col justify-between min-h-[150px]">
          <div className="space-y-2.5 animate-pulse">
            <div className="h-9 w-28 rounded-lg bg-[#121212]/15" />
            <div className="h-4 w-48 rounded-md bg-[#121212]/15" />
          </div>
          <div className="flex items-center justify-between mt-4 animate-pulse">
            <div className="h-7 w-32 rounded-lg bg-white/60 border-2 border-[#121212]/20" />
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-8 rounded-xl bg-white/60 border-2 border-[#121212]/20" />
              <div className="w-8 h-8 rounded-xl bg-white/60 border-2 border-[#121212]/20" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error && !stats) {
    return (
      <div
        role="alert"
        className="my-2 bg-white border-2 border-[#121212] rounded-2xl p-4 shadow-[4px_4px_0px_#121212] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 text-sm font-bold text-[#121212]">
          <div className="w-8 h-8 rounded-xl bg-[#F36B4F] border-2 border-[#121212] flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4 text-[#121212]" />
          </div>
          <span>{error}</span>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer self-start sm:self-auto"
        >
          Retry
        </button>
      </div>
    )
  }

  if (!stats) {
    return null
  }

  const topHabit = stats.topStreakHabit

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
      {/* Sky Blue Highlight Card */}
      <div className="relative overflow-hidden bg-[#8DB5F5] border-2 border-[#121212] rounded-2xl p-5 shadow-[4px_4px_0px_#121212] flex flex-col justify-between min-h-[150px] transition-transform hover:-translate-y-0.5">
        <div>
          <div className="text-3xl sm:text-4xl font-black font-display text-[#121212] tracking-tight flex items-center gap-2">
            <span>
              {stats.bestStreak} {stats.bestStreak === 1 ? 'Day' : 'Days'}
            </span>
            <Flame className="w-8 h-8 text-[#121212]" />
          </div>
          {topHabit ? (
            <button
              type="button"
              onClick={() => onSelectTopHabit(topHabit.id)}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#121212] mt-1 cursor-pointer hover:underline text-left"
            >
              <span>Current Best Streak</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#121212] mt-1">
              <span>Current Best Streak</span>
            </div>
          )}
        </div>

        {/* Playful Neo-Brutalist Sticker Graphics at bottom */}
        <div className="flex items-end justify-between mt-4 select-none gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              title={topHabit?.title}
              className="inline-block truncate max-w-[160px] sm:max-w-[200px] px-2.5 py-1 bg-white/90 text-[#121212] font-extrabold text-[11px] rounded-lg border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212]"
            >
              {topHabit ? `#1 ${topHabit.title}` : 'No streaks yet'}
            </span>
            <span className="flex items-center gap-1 text-xs font-bold text-[#121212]/80 whitespace-nowrap">
              <Zap className="w-3.5 h-3.5 shrink-0" /> {stats.streakStatusLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 -mr-1 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-white border-2 border-[#121212] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212] transform -rotate-12">
              <Zap className="w-4 h-4 text-[#121212]" />
            </div>
            <div className="w-8 h-8 rounded-xl bg-white border-2 border-[#121212] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212] transform rotate-6">
              <Clock className="w-4 h-4 text-[#121212]" />
            </div>
          </div>
        </div>
      </div>

      {/* Coral Orange Highlight Card */}
      <div className="relative overflow-hidden bg-[#F36B4F] border-2 border-[#121212] rounded-2xl p-5 shadow-[4px_4px_0px_#121212] flex flex-col justify-between min-h-[150px] transition-transform hover:-translate-y-0.5">
        <div>
          <div className="text-3xl sm:text-4xl font-black font-display text-[#121212] tracking-tight flex items-center gap-2">
            <span>
              {stats.completedTodayCount} / {stats.totalActiveHabits}
            </span>
            <Sparkles className="w-8 h-8 text-[#121212]" />
          </div>
          <button
            type="button"
            onClick={onViewTodayHabits}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#121212] mt-1 cursor-pointer hover:underline text-left"
          >
            <span>Today&apos;s Habits Completed</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Playful Neo-Brutalist Mascot & Stickers */}
        <div className="flex items-end justify-between mt-4 select-none">
          <div className="flex items-center gap-2">
            <span className="inline-block px-2.5 py-1 bg-white/90 text-[#121212] font-extrabold text-[11px] rounded-lg border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212]">
              {stats.todayCompletionPercent}% Consistency
            </span>
          </div>

          <div className="flex items-center gap-1.5 -mr-1 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-white border-2 border-[#121212] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212] transform -rotate-6">
              <Heart className="w-4 h-4 text-[#121212]" />
            </div>
            <div className="w-8 h-8 rounded-xl bg-white border-2 border-[#121212] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212] transform rotate-12">
              <ThumbsUp className="w-4 h-4 text-[#121212]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
