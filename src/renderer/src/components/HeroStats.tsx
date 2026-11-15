import React from 'react'
import { ArrowRightIcon, Flame, Sparkles, Zap, Clock, Heart, ThumbsUp } from './Icons'

interface HeroStatsProps {
  bestStreak: number
  completedCount: number
  totalCount: number
}

export const HeroStats: React.FC<HeroStatsProps> = ({
  bestStreak,
  completedCount,
  totalCount
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
      {/* Sky Blue Highlight Card */}
      <div className="relative overflow-hidden bg-[#8DB5F5] border-2 border-[#121212] rounded-2xl p-5 shadow-[4px_4px_0px_#121212] flex flex-col justify-between min-h-[150px] transition-transform hover:-translate-y-0.5">
        <div>
          <div className="text-3xl sm:text-4xl font-black font-display text-[#121212] tracking-tight flex items-center gap-2">
            <span>{bestStreak} Days</span>
            <Flame className="w-8 h-8 text-[#121212]" />
          </div>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#121212] mt-1 cursor-pointer hover:underline">
            <span>Current Best Streak</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Playful Neo-Brutalist Sticker Graphics at bottom */}
        <div className="flex items-end justify-between mt-4 select-none">
          <div className="flex items-center gap-2">
            <span className="inline-block px-2.5 py-1 bg-white/90 text-[#121212] font-extrabold text-[11px] rounded-lg border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212]">
              LeetCode #1
            </span>
            <span className="flex items-center gap-1 text-xs font-bold text-[#121212]/80">
              <Zap className="w-3.5 h-3.5" /> On fire!
            </span>
          </div>

          <div className="flex items-center gap-1.5 -mr-1">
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
              {completedCount} / {totalCount}
            </span>
            <Sparkles className="w-8 h-8 text-[#121212]" />
          </div>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#121212] mt-1 cursor-pointer hover:underline">
            <span>Today's Habits Completed</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Playful Neo-Brutalist Mascot & Stickers */}
        <div className="flex items-end justify-between mt-4 select-none">
          <div className="flex items-center gap-2">
            <span className="inline-block px-2.5 py-1 bg-white/90 text-[#121212] font-extrabold text-[11px] rounded-lg border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212]">
              {Math.round((completedCount / (totalCount || 1)) * 100)}% Consistency
            </span>
          </div>

          <div className="flex items-center gap-1.5 -mr-1">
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
