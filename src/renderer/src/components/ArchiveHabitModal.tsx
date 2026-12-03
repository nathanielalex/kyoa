import React, { useEffect } from 'react'
import { Habit } from '../types/habit'
import { AlertCircle, ArchiveIcon, CrossIcon, FlameIcon, HabitIcon } from './Icons'

interface ArchiveHabitModalProps {
  habit: Habit | null
  isArchiving: boolean
  error: string | null
  onClose: () => void
  onConfirm: (habit: Habit) => void
}

const COLOR_BG_MAP: Record<Habit['color'], string> = {
  sky: 'bg-[#8DB5F5]',
  coral: 'bg-[#F36B4F]',
  lilac: 'bg-[#C7B8F5]',
  yellow: 'bg-[#FFD15C]',
  mint: 'bg-[#65C18C]',
  peach: 'bg-[#FDBA9B]'
}

/**
 * Neo-Brutalist confirmation dialog for archiving a habit while preserving its history and milestones.
 */
export const ArchiveHabitModal: React.FC<ArchiveHabitModalProps> = ({
  habit,
  isArchiving,
  error,
  onClose,
  onConfirm
}) => {
  useEffect(() => {
    if (!habit) return

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !isArchiving) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [habit, isArchiving, onClose])

  if (!habit) return null

  const iconBg = COLOR_BG_MAP[habit.color] || COLOR_BG_MAP.yellow

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={() => {
        if (!isArchiving) {
          onClose()
        }
      }}
    >
      <div
        className="relative w-full max-w-md bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[6px_6px_0px_#121212]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-habit-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl border-2 border-[#121212] bg-[#C7B8F5] flex items-center justify-center text-[#121212] shadow-[2px_2px_0px_#121212]">
              <ArchiveIcon className="w-4 h-4" />
            </div>
            <h2
              id="archive-habit-modal-title"
              className="text-xl font-black font-display text-[#121212]"
            >
              Archive Habit?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isArchiving}
            aria-label="Close archive confirmation"
            className="w-9 h-9 rounded-full border-2 border-[#121212] bg-[#F8F5EC] flex items-center justify-center text-[#121212] hover:bg-[#C7B8F5] transition-colors cursor-pointer shadow-[1.5px_1.5px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CrossIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Habit Preview Card */}
        <div className="p-3.5 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex items-center gap-3 mb-4">
          <div
            className={`w-11 h-11 rounded-xl border-2 border-[#121212] ${iconBg} flex items-center justify-center shrink-0 shadow-[1.5px_1.5px_0px_#121212]`}
          >
            <HabitIcon iconName={habit.iconName} className="w-5 h-5 text-[#121212]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-black text-[#121212] truncate">{habit.title}</p>
            <div className="flex items-center gap-2 mt-0.5 text-xs font-bold text-[#5C5C66]">
              <span>{habit.category}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-[#121212]">
                <FlameIcon className="w-3 h-3 text-[#F36B4F]" />
                {habit.streak}d streak
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm font-medium text-[#5C5C66] leading-relaxed mb-4">
          Archiving <span className="font-bold text-[#121212]">{habit.title}</span> removes it from
          Today&apos;s Habits and your dashboard stats. Its heatmap, completion history, and
          milestones stay safely saved, and you can restore it anytime.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#F36B4F]/15 border-2 border-[#F36B4F] text-[#121212] text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#F36B4F] shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-[#121212]/10">
          <button
            type="button"
            onClick={onClose}
            disabled={isArchiving}
            className="px-4 py-2.5 rounded-xl border-2 border-[#121212] bg-[#F8F5EC] text-[#121212] text-xs font-bold hover:bg-[#F2EDE0] shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(habit)}
            disabled={isArchiving}
            className="px-5 py-2.5 rounded-xl border-2 border-[#121212] bg-[#C7B8F5] text-[#121212] text-xs font-black hover:bg-[#B8A4F3] hover:shadow-[3px_3px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] shadow-[2px_2px_0px_#121212] transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
          >
            <ArchiveIcon className="w-3.5 h-3.5" />
            <span>{isArchiving ? 'Archiving...' : 'Archive Habit'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
