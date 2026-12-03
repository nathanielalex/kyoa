import React, { useEffect, useRef, useState } from 'react'
import { HEATMAP_THEMES } from '@shared/settings'
import { Habit, HeatmapTheme, WeekStartDay } from '../types/habit'
import { getWeeklyTarget } from '../utils/schedule'
import { Award } from 'lucide-react'
import {
  FlameIcon,
  CheckIcon,
  ChevronRightIcon,
  MoreDotsIcon,
  HabitIcon,
  EditIcon,
  TrashIcon,
  ArchiveIcon,
  ArchiveRestoreIcon
} from './Icons'

interface HabitCardProps {
  habit: Habit
  weekStartDay?: WeekStartDay
  showWeeklyDots?: boolean
  heatmapTheme?: HeatmapTheme
  isRestoring?: boolean
  onSelect: (habit: Habit) => void
  onToggleComplete: (id: string, e: React.MouseEvent) => void
  onEditRequest: (habit: Habit) => void
  onArchiveRequest?: (habit: Habit) => void
  onRestoreRequest?: (habit: Habit) => void
  onDeleteRequest: (habit: Habit) => void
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

const MONDAY_DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const SUNDAY_DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  weekStartDay = 'monday',
  showWeeklyDots = true,
  heatmapTheme = 'mint',
  isRestoring = false,
  onSelect,
  onToggleComplete,
  onEditRequest,
  onArchiveRequest,
  onRestoreRequest,
  onDeleteRequest
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isMenuOpen) return

    const handleClickOutside = (e: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  const colorTheme = COLOR_MAP[habit.color] || COLOR_MAP.yellow
  const isArchived = habit.isArchived
  const dayLabels = weekStartDay === 'sunday' ? SUNDAY_DAY_LABELS : MONDAY_DAY_LABELS
  const dotAccentColor = HEATMAP_THEMES[heatmapTheme].accent
  const weeklyTarget = getWeeklyTarget(habit)
  const weeklyDone = habit.last7Days.filter(Boolean).length
  const weeklyMet = weeklyTarget !== null && weeklyDone >= weeklyTarget

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(habit)}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onSelect(habit)
        }
      }}
      className={`group relative ${
        isArchived ? 'bg-[#FAF8F3]' : 'bg-white'
      } border-2 border-[#121212] rounded-2xl p-4 sm:p-5 shadow-[3px_3px_0px_#121212] hover:shadow-[5px_5px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] transition-all cursor-pointer select-none ${
        isMenuOpen ? 'z-20' : ''
      }`}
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
              {isArchived && (
                <span className="text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full border border-[#121212] bg-[#C7B8F5] text-[#121212]">
                  Archived
                </span>
              )}
            </div>

            <p className="text-xs text-[#5C5C66] font-medium truncate mb-2">
              {habit.schedule}
            </p>

            {/* Bottom Row: Streak & 7-Day Dots (Active) or Best Streak (Archived) */}
            <div className="flex items-center gap-3 flex-wrap">
              {isArchived ? (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F2EDE0] border border-[#121212] text-[#121212] text-xs font-black shadow-[1.5px_1.5px_0px_#121212]">
                  <Award className="w-3.5 h-3.5 text-[#121212]" />
                  <span>
                    Best: {habit.bestStreak} {habit.bestStreak === 1 ? 'Day' : 'Days'}
                  </span>
                </div>
              ) : (
                <>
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
                  {showWeeklyDots && (
                    <div className="hidden sm:flex items-center gap-1 bg-[#F8F5EC] px-2 py-1 rounded-lg border border-[#121212]/30">
                      {habit.last7Days.map((done, idx) => (
                        <div
                          key={idx}
                          title={`${dayLabels[idx]}: ${done ? 'Completed' : 'Missed'}`}
                          style={done ? { backgroundColor: dotAccentColor } : undefined}
                          className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[8px] font-bold border ${
                            done
                              ? 'border-[#121212] text-black'
                              : 'bg-[#EFE8DC] border-[#121212]/20 text-[#8F8F99]'
                          }`}
                        >
                          {dayLabels[idx]}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Quick Action & Details Arrow */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t border-[#121212]/10 sm:border-t-0">
          {isArchived ? (
            <button
              type="button"
              disabled={isRestoring}
              onClick={(e) => {
                e.stopPropagation()
                onRestoreRequest?.(habit)
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#121212] bg-[#FFD15C] hover:bg-[#FFE082] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] transition-all active:scale-95 cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
            >
              <ArchiveRestoreIcon className="w-3.5 h-3.5" />
              <span>{isRestoring ? 'Restoring...' : 'Restore'}</span>
            </button>
          ) : (
            /* Check-in Toggle Button */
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
          )}

          {/* More options & navigate arrow */}
          <div className="flex items-center gap-1">
            <div ref={menuRef} className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                title="More options"
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                onClick={(e) => {
                  e.stopPropagation()
                  setIsMenuOpen((prev) => !prev)
                }}
                className={`w-8 h-8 rounded-lg border border-[#121212]/40 flex items-center justify-center transition-colors cursor-pointer ${
                  isMenuOpen
                    ? 'bg-[#121212] text-white border-[#121212]'
                    : 'bg-white text-[#5C5C66] hover:text-[#121212] hover:bg-[#F8F5EC]'
                }`}
              >
                <MoreDotsIcon className="w-4 h-4" />
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-44 bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] p-1 z-30"
                >
                  {isArchived && onRestoreRequest && (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={isRestoring}
                      onClick={(e) => {
                        e.stopPropagation()
                        setIsMenuOpen(false)
                        onRestoreRequest(habit)
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-[#121212] hover:bg-[#65C18C] transition-colors cursor-pointer text-left disabled:opacity-50 disabled:pointer-events-none"
                    >
                      <ArchiveRestoreIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{isRestoring ? 'Restoring...' : 'Restore Habit'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={(e) => {
                      e.stopPropagation()
                      setIsMenuOpen(false)
                      onEditRequest(habit)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-[#121212] hover:bg-[#FFD15C] transition-colors cursor-pointer text-left"
                  >
                    <EditIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Edit Habit</span>
                  </button>
                  {!isArchived && onArchiveRequest && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={(e) => {
                        e.stopPropagation()
                        setIsMenuOpen(false)
                        onArchiveRequest(habit)
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-[#121212] hover:bg-[#C7B8F5] transition-colors cursor-pointer text-left"
                    >
                      <ArchiveIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>Archive Habit</span>
                    </button>
                  )}
                  <div className="my-1 border-t border-[#121212]/10" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={(e) => {
                      e.stopPropagation()
                      setIsMenuOpen(false)
                      onDeleteRequest(habit)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-[#121212] hover:bg-[#F36B4F] hover:text-white transition-colors cursor-pointer text-left"
                  >
                    <TrashIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Delete Habit</span>
                  </button>
                </div>
              )}
            </div>

            <div className="w-8 h-8 rounded-lg border-2 border-[#121212] bg-[#F8F5EC] group-hover:bg-[#C7B8F5] flex items-center justify-center text-[#121212] transition-colors shadow-[1.5px_1.5px_0px_#121212]">
              <ChevronRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
