import React, { useEffect } from 'react'
import { Habit } from '../types/habit'
import { AlertCircle, CrossIcon, FlameIcon, HabitIcon, TrashIcon } from './Icons'

interface DeleteHabitModalProps {
  habit: Habit | null
  isDeleting: boolean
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
 * Neo-Brutalist confirmation dialog for permanently deleting a habit and its completion history.
 */
export const DeleteHabitModal: React.FC<DeleteHabitModalProps> = ({
  habit,
  isDeleting,
  error,
  onClose,
  onConfirm
}) => {
  useEffect(() => {
    if (!habit) return

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !isDeleting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [habit, isDeleting, onClose])

  if (!habit) return null

  const iconBg = COLOR_BG_MAP[habit.color] || COLOR_BG_MAP.yellow

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={() => {
        if (!isDeleting) {
          onClose()
        }
      }}
    >
      <div
        className="relative w-full max-w-md bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[6px_6px_0px_#121212]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-habit-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl border-2 border-[#121212] bg-[#F36B4F] flex items-center justify-center text-white shadow-[2px_2px_0px_#121212]">
              <TrashIcon className="w-4 h-4" />
            </div>
            <h2
              id="delete-habit-modal-title"
              className="text-xl font-black font-display text-[#121212]"
            >
              Delete Habit?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close delete confirmation"
            className="w-9 h-9 rounded-full border-2 border-[#121212] bg-[#F8F5EC] flex items-center justify-center text-[#121212] hover:bg-[#F36B4F] hover:text-white transition-colors cursor-pointer shadow-[1.5px_1.5px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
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
          This will permanently delete <span className="font-bold text-[#121212]">{habit.title}</span>{' '}
          and all of its logged completion history. This action cannot be undone.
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
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-xl border-2 border-[#121212] bg-[#F8F5EC] text-[#121212] text-xs font-bold hover:bg-[#F2EDE0] shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(habit)}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-xl border-2 border-[#121212] bg-[#F36B4F] text-white text-xs font-black hover:shadow-[3px_3px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] shadow-[2px_2px_0px_#121212] transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
          >
            <TrashIcon className="w-3.5 h-3.5" />
            <span>{isDeleting ? 'Deleting...' : 'Delete Habit'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
