import React, { useState } from 'react'
import { Habit, HabitCategory } from '../types/habit'
import { CrossIcon, HabitIcon, Sparkles, AlertCircle, ArrowRight } from './Icons'

interface AddHabitModalProps {
  isOpen: boolean
  onClose: () => void
  onAddHabit: (newHabit: Habit) => void
}

const CATEGORIES: HabitCategory[] = ['Fitness', 'Coding', 'Mindfulness', 'Productivity', 'Daily']

const COLOR_OPTIONS: Array<{ key: Habit['color']; label: string; bg: string }> = [
  { key: 'sky', label: 'Sky Blue', bg: 'bg-[#8DB5F5]' },
  { key: 'coral', label: 'Coral', bg: 'bg-[#F36B4F]' },
  { key: 'lilac', label: 'Lilac', bg: 'bg-[#C7B8F5]' },
  { key: 'yellow', label: 'Yellow', bg: 'bg-[#FFD15C]' },
  { key: 'mint', label: 'Mint', bg: 'bg-[#65C18C]' },
  { key: 'peach', label: 'Peach', bg: 'bg-[#FDBA9B]' }
]

const ICON_OPTIONS = [
  { key: 'dumbbell', label: 'Gym' },
  { key: 'code', label: 'LeetCode' },
  { key: 'run', label: 'Run' },
  { key: 'book', label: 'Reading' },
  { key: 'calm', label: 'Calm' },
  { key: 'water', label: 'Hydration' },
  { key: 'star', label: 'Goal' }
]

export const AddHabitModal: React.FC<AddHabitModalProps> = ({ isOpen, onClose, onAddHabit }) => {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<HabitCategory>('Fitness')
  const [schedule, setSchedule] = useState('Every day • Morning')
  const [selectedColor, setSelectedColor] = useState<Habit['color']>('yellow')
  const [selectedIcon, setSelectedIcon] = useState('dumbbell')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Please enter a habit title')
      return
    }

    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      title: title.trim(),
      category,
      schedule: schedule.trim() || 'Daily',
      streak: 1,
      bestStreak: 1,
      completedToday: false,
      color: selectedColor,
      iconName: selectedIcon,
      last7Days: [false, false, false, false, false, false, false],
      description: description.trim()
    }

    onAddHabit(newHabit)
    // Reset form
    setTitle('')
    setSchedule('Every day • Morning')
    setDescription('')
    setError('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[6px_6px_0px_#121212] flex flex-col max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#121212]" />
            <h2 className="text-xl sm:text-2xl font-black font-display text-[#121212]">
              New Habit Routine
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border-2 border-[#121212] bg-[#F8F5EC] flex items-center justify-center text-[#121212] hover:bg-[#F36B4F] hover:text-white transition-colors cursor-pointer shadow-[1.5px_1.5px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5"
          >
            <CrossIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-[#F36B4F]/15 border-2 border-[#F36B4F] text-[#121212] text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#F36B4F] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Habit Title */}
          <div>
            <label className="block text-xs font-bold text-[#121212] uppercase tracking-wider mb-1.5">
              Habit Title <span className="text-[#F36B4F]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError('')
              }}
              placeholder="e.g. Gym Workout, LeetCode, Morning Run..."
              className="w-full px-4 py-2.5 text-sm bg-white border-2 border-[#121212] rounded-xl shadow-[2px_2px_0px_#121212] focus:outline-none focus:shadow-[3px_3px_0px_#121212] font-semibold text-[#121212]"
              autoFocus
            />
          </div>

          {/* Icon Selection */}
          <div>
            <label className="block text-xs font-bold text-[#121212] uppercase tracking-wider mb-1.5">
              Pick an Icon
            </label>
            <div className="grid grid-cols-7 gap-2">
              {ICON_OPTIONS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedIcon(item.key)}
                  className={`h-11 rounded-xl border-2 border-[#121212] flex items-center justify-center transition-all cursor-pointer ${
                    selectedIcon === item.key
                      ? 'bg-[#FFD15C] text-[#121212] shadow-[2px_2px_0px_#121212] scale-105'
                      : 'bg-[#F8F5EC] text-[#5C5C66] hover:bg-white hover:text-[#121212] shadow-[1px_1px_0px_#121212]'
                  }`}
                  title={item.label}
                >
                  <HabitIcon iconName={item.key} className="w-5 h-5" />
                </button>
              ))}
            </div>
          </div>

          {/* Category Selection */}
          <div>
            <label className="block text-xs font-bold text-[#121212] uppercase tracking-wider mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl border-2 border-[#121212] text-xs font-bold transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-[#C7B8F5] text-[#121212] shadow-[2px_2px_0px_#121212]'
                      : 'bg-white text-[#5C5C66] hover:text-[#121212] shadow-[1px_1px_0px_#121212]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule / Frequency */}
          <div>
            <label className="block text-xs font-bold text-[#121212] uppercase tracking-wider mb-1.5">
              Schedule & Frequency
            </label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="e.g. Every day • Morning, 4x a week..."
              className="w-full px-4 py-2.5 text-sm bg-white border-2 border-[#121212] rounded-xl shadow-[2px_2px_0px_#121212] focus:outline-none focus:shadow-[3px_3px_0px_#121212] font-semibold text-[#121212]"
            />
          </div>

          {/* Color Accent Theme */}
          <div>
            <label className="block text-xs font-bold text-[#121212] uppercase tracking-wider mb-1.5">
              Color Accent
            </label>
            <div className="flex items-center gap-3">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setSelectedColor(c.key)}
                  className={`w-8 h-8 rounded-full border-2 border-[#121212] ${c.bg} transition-all cursor-pointer ${
                    selectedColor === c.key
                      ? 'ring-2 ring-offset-2 ring-[#121212] scale-110 shadow-[2px_2px_0px_#121212]'
                      : 'hover:scale-105'
                  }`}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-bold text-[#121212] uppercase tracking-wider mb-1.5">
              Description / Goal (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this habit matters to your daily routine..."
              className="w-full px-4 py-2 text-sm bg-white border-2 border-[#121212] rounded-xl shadow-[2px_2px_0px_#121212] focus:outline-none focus:shadow-[3px_3px_0px_#121212] font-medium text-[#121212] resize-none"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-[#121212]/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border-2 border-[#121212] bg-[#F8F5EC] text-[#121212] text-xs font-bold hover:bg-[#F2EDE0] shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black hover:shadow-[3px_3px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] shadow-[2px_2px_0px_#121212] transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>Create Habit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
