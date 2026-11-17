import React from 'react'
import { Habit } from '../types/habit'
import { getWeeklyTarget } from '../utils/schedule'
import {
  FlameIcon,
  CheckIcon,
  ChevronRightIcon,
  MoreDotsIcon,
  HabitIcon
} from './Icons'

interface HabitCardProps {
  habit: Habit
  onSelect: (habit: Habit) => void
  onToggleComplete: (id: string, e: React.MouseEvent) => void
}

const COLOR_MAP: Record<Habit['color'], { bg: string; border: string; badge: string }> = {
  sky: {
    bg: 'bg-[#8DB5F5]',
    border: 'border-[#121212]',
    badge: 'bg-[#8DB5F5]/30 text-[#121212]'
  },
  coral: {
    bg: 'bg-[#F36B4F]',
    border: 'border-[#121212]',
    badge: 'bg-[#F36B4F]/20 text-[#121212]'
  },
  lilac: {
    bg: 'bg-[#C7B8F5]',
    border: 'border-[#121212]',
    badge: 'bg-[#C7B8F5]/30 text-[#121212]'
  },
  yellow: {
    bg: 'bg-[#FFD15C]',
    border: 'border-[#121212]',
    badge: 'bg-[#FFD15C]/40 text-[#121212]'
  },
  mint: {
    bg: 'bg-[#65C18C]',
    border: 'border-[#121212]',
    badge: 'bg-[#65C18C]/20 text-[#121212]'
  },
  peach: {
    bg: 'bg-[#FDBA9B]',
    border: 'border-[#121212]',
    badge: 'bg-[#FDBA9B]/30 text-[#121212]'
  }
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onSelect, onToggleComplete }) => {
  const colorTheme = COLOR_MAP[habit.color] || COLOR_MAP.yellow
  const weeklyTarget = getWeeklyTarget(habit)
  const weeklyDone = habit.last7Days.filter(Boolean).length
  const weeklyMet = weeklyTarget !== null && weeklyDone >= weeklyTarget

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(habit)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(habit)
        }
      }}
      className="group relative bg-white border-2 border-[#121212] rounded-2xl p-4 sm:p-5 shadow-[3px_3px_0px_#121212] hover:shadow-[5px_5px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] transition-all cursor-pointer select-none"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Icon & Core Info */}
        <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
          {/* Distinctive Icon Box */}
          <div
            className={`w-12 h-12 rounded-2xl border-2 border-[#121212] ${colorTheme.bg} flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#121212] group-hover:scale-105 transition-transform`}
          >
            <HabitIcon iconName={habit.iconName} className="w-6 h-6 text-[#121212]" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <h3 className="text-base sm:text-lg font-bold text-[#121212] tracking-tight truncate group-hover:text-black">
                {habit.title}
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md border border-[#121212] bg-[#F8F5EC] text-[#5C5C66]">
                {habit.category}
              </span>
            </div>

            <p className="text-xs text-[#5C5C66] font-medium truncate mb-2">
              {habit.schedule}
            </p>

            {/* Bottom Row: Streak & 7-Day Dots */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Streak Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFD15C] border border-[#121212] text-[#121212] text-xs font-black shadow-[1.5px_1.5px_0px_#121212]">
                <FlameIcon className="w-3.5 h-3.5 text-[#F36B4F]" />
                <span>{habit.streak} Days</span>
              </div>

              {/* Weekly Target Progress Badge (for Nx a week habits) */}
              {weeklyTarget !== null && (
                <div
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#121212] text-xs font-black shadow-[1.5px_1.5px_0px_#121212] ${
                    weeklyMet ? 'bg-[#65C18C] text-[#121212]' : 'bg-[#F8F5EC] text-[#121212]'
                  }`}
                >
                  <span>
                    {weeklyDone}/{weeklyTarget} this week
                  </span>
                </div>
              )}

              {/* Weekly Micro-Heatmap dots */}
              <div className="hidden sm:flex items-center gap-1 bg-[#F8F5EC] px-2 py-1 rounded-lg border border-[#121212]/30">
                {habit.last7Days.map((done, idx) => (
                  <div
                    key={idx}
                    title={`${DAY_LABELS[idx]}: ${done ? 'Completed' : 'Missed'}`}
                    className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[8px] font-bold border ${
                      done
                        ? 'bg-[#65C18C] border-[#121212] text-black'
                        : 'bg-[#EFE8DC] border-[#121212]/20 text-[#8F8F99]'
                    }`}
                  >
                    {DAY_LABELS[idx]}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Quick Action & Details Arrow */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t border-[#121212]/10 sm:border-t-0">
          {/* Check-in Toggle Button */}
          <button
            type="button"
            onClick={(e) => onToggleComplete(habit.id, e)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#121212] text-xs font-bold transition-all active:scale-95 cursor-pointer ${
              habit.completedToday
                ? 'bg-[#65C18C] text-[#121212] shadow-[2px_2px_0px_#121212]'
                : 'bg-white hover:bg-[#F2EDE0] text-[#5C5C66] shadow-[2px_2px_0px_#121212]'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-md border-2 border-[#121212] flex items-center justify-center ${
                habit.completedToday ? 'bg-[#121212] text-white' : 'bg-white'
              }`}
            >
              {habit.completedToday && <CheckIcon className="w-3 h-3 text-white" />}
            </div>
            <span>{habit.completedToday ? 'Done Today' : 'Mark Done'}</span>
          </button>

          {/* More options & navigate arrow */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="More options"
              onClick={(e) => {
                e.stopPropagation()
              }}
              className="w-8 h-8 rounded-lg border border-[#121212]/40 bg-white flex items-center justify-center text-[#5C5C66] hover:text-[#121212] hover:bg-[#F8F5EC]"
            >
              <MoreDotsIcon className="w-4 h-4" />
            </button>

            <div className="w-8 h-8 rounded-lg border-2 border-[#121212] bg-[#F8F5EC] group-hover:bg-[#C7B8F5] flex items-center justify-center text-[#121212] transition-colors shadow-[1.5px_1.5px_0px_#121212]">
              <ChevronRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
