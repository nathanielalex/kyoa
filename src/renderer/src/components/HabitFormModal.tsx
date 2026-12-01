import React, { useEffect, useState } from 'react'
import {
  CreateHabitInput,
  DayOfWeek,
  Habit,
  HabitFrequency,
  StoredHabitCategory
} from '../types/habit'
import { DAYS_OF_WEEK, formatSchedule } from '../utils/schedule'
import { CrossIcon, EditIcon, HabitIcon, Sparkles, AlertCircle, ArrowRight } from './Icons'

interface HabitFormModalProps {
  isOpen: boolean
  habit?: Habit | null
  isSubmitting: boolean
  submitError: string | null
  onClose: () => void
  onSubmit: (input: CreateHabitInput, existingHabitId?: string) => void
}

const CATEGORIES: StoredHabitCategory[] = [
  'Fitness',
  'Coding',
  'Mindfulness',
  'Productivity',
  'Daily'
]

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

type FrequencyMode = HabitFrequency['type']

const FREQUENCY_MODES: Array<{ key: FrequencyMode; label: string }> = [
  { key: 'daily', label: 'Every day' },
  { key: 'weekly_target', label: 'Times / week' },
  { key: 'specific_days', label: 'Specific days' }
]

const WEEKLY_TARGETS = [1, 2, 3, 4, 5, 6]
const TIME_OF_DAY_OPTIONS = ['Anytime', 'Morning', 'Afternoon', 'Evening']
const DEFAULT_DAYS: DayOfWeek[] = ['Mon', 'Wed', 'Fri']

interface HabitFormDialogProps {
  habit?: Habit | null
  isSubmitting: boolean
  submitError: string | null
  onClose: () => void
  onSubmit: (input: CreateHabitInput, existingHabitId?: string) => void
}

const HabitFormDialog: React.FC<HabitFormDialogProps> = ({
  habit,
  isSubmitting,
  submitError,
  onClose,
  onSubmit
}) => {
  const isEditMode = Boolean(habit)

  const [title, setTitle] = useState(() => habit?.title ?? '')
  const [category, setCategory] = useState<StoredHabitCategory>(() => habit?.category ?? 'Fitness')
  const [frequencyMode, setFrequencyMode] = useState<FrequencyMode>(
    () => habit?.frequency.type ?? 'daily'
  )
  const [weeklyTarget, setWeeklyTarget] = useState<number>(() =>
    habit?.frequency.type === 'weekly_target' ? habit.frequency.targetPerWeek : 3
  )
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>(() =>
    habit?.frequency.type === 'specific_days' && habit.frequency.days.length > 0
      ? habit.frequency.days
      : DEFAULT_DAYS
  )
  const [timeOfDay, setTimeOfDay] = useState<string>(
    () => habit?.frequency.timeOfDay ?? 'Anytime'
  )
  const [selectedColor, setSelectedColor] = useState<Habit['color']>(
    () => habit?.color ?? 'yellow'
  )
  const [selectedIcon, setSelectedIcon] = useState(() => habit?.iconName ?? 'dumbbell')
  const [description, setDescription] = useState(() => habit?.description ?? '')
  const [error, setError] = useState('')

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSubmitting, onClose])

  const buildFrequency = (): HabitFrequency => {
    const time = timeOfDay === 'Anytime' ? undefined : timeOfDay
    if (frequencyMode === 'weekly_target') {
      return { type: 'weekly_target', targetPerWeek: weeklyTarget, timeOfDay: time }
    }
    if (frequencyMode === 'specific_days') {
      return { type: 'specific_days', days: selectedDays, timeOfDay: time }
    }
    return { type: 'daily', timeOfDay: time }
  }

  const toggleDay = (day: DayOfWeek): void => {
    setSelectedDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
    if (error) setError('')
  }

  const frequency = buildFrequency()
  const schedulePreview = formatSchedule(frequency)
  const displayedError = error || submitError

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (isSubmitting) return

    if (!title.trim()) {
      setError('Please enter a habit title')
      return
    }
    if (frequencyMode === 'specific_days' && selectedDays.length === 0) {
      setError('Please select at least one day of the week')
      return
    }

    const trimmedDescription = description.trim()
    const payload: CreateHabitInput = {
      title: title.trim(),
      category,
      frequency,
      color: selectedColor,
      iconName: selectedIcon,
      // Pass explicit empty string in edit mode so clearing an existing description persists in SQLite
      description: isEditMode ? trimmedDescription : trimmedDescription || undefined
    }

    onSubmit(payload, habit?.id)
  }

  const submitLabel = isEditMode
    ? isSubmitting
      ? 'Saving...'
      : 'Save Changes'
    : isSubmitting
      ? 'Creating...'
      : 'Create Habit'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={() => {
        if (!isSubmitting) {
          onClose()
        }
      }}
    >
      <div
        className="relative w-full max-w-lg bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[6px_6px_0px_#121212] flex flex-col max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-form-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-2">
            {isEditMode ? (
              <EditIcon className="w-5 h-5 text-[#121212]" />
            ) : (
              <Sparkles className="w-5 h-5 text-[#121212]" />
            )}
            <h2
              id="habit-form-modal-title"
              className="text-xl sm:text-2xl font-black font-display text-[#121212]"
            >
              {isEditMode ? 'Edit Habit Routine' : 'New Habit Routine'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close habit form"
            className="w-9 h-9 rounded-full border-2 border-[#121212] bg-[#F8F5EC] flex items-center justify-center text-[#121212] hover:bg-[#F36B4F] hover:text-white transition-colors cursor-pointer shadow-[1.5px_1.5px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CrossIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {displayedError && (
            <div className="p-3 rounded-xl bg-[#F36B4F]/15 border-2 border-[#F36B4F] text-[#121212] text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#F36B4F] shrink-0" />
              <span>{displayedError}</span>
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
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-[#121212] uppercase tracking-wider">
                Schedule & Frequency
              </label>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F8F5EC] border border-[#121212]/40 text-[#121212]">
                {schedulePreview}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212] space-y-3">
              {/* Frequency Mode Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {FREQUENCY_MODES.map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    onClick={() => {
                      setFrequencyMode(mode.key)
                      if (error) setError('')
                    }}
                    className={`px-2.5 py-2 rounded-xl border-2 border-[#121212] text-xs font-bold transition-all cursor-pointer ${
                      frequencyMode === mode.key
                        ? 'bg-[#121212] text-white shadow-[2px_2px_0px_#8DB5F5]'
                        : 'bg-white text-[#5C5C66] hover:text-[#121212] shadow-[1px_1px_0px_#121212]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Contextual Frequency Controls */}
              {frequencyMode === 'daily' && (
                <p className="text-xs font-medium text-[#5C5C66]">
                  Track this routine every single day to build an unbroken streak.
                </p>
              )}

              {frequencyMode === 'weekly_target' && (
                <div>
                  <span className="block text-[11px] font-bold text-[#5C5C66] mb-1.5">
                    Target days per week
                  </span>
                  <div className="grid grid-cols-6 gap-1.5">
                    {WEEKLY_TARGETS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setWeeklyTarget(count)}
                        className={`py-1.5 rounded-xl border-2 border-[#121212] text-xs font-black transition-all cursor-pointer ${
                          weeklyTarget === count
                            ? 'bg-[#FFD15C] text-[#121212] shadow-[2px_2px_0px_#121212]'
                            : 'bg-white text-[#5C5C66] hover:text-[#121212] shadow-[1px_1px_0px_#121212]'
                        }`}
                      >
                        {count}x
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {frequencyMode === 'specific_days' && (
                <div>
                  <span className="block text-[11px] font-bold text-[#5C5C66] mb-1.5">
                    Select days
                  </span>
                  <div className="grid grid-cols-7 gap-1.5">
                    {DAYS_OF_WEEK.map((day) => {
                      const isSelected = selectedDays.includes(day.key)
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => toggleDay(day.key)}
                          title={day.key}
                          aria-label={day.key}
                          aria-pressed={isSelected}
                          className={`h-9 rounded-xl border-2 border-[#121212] text-xs font-black transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#65C18C] text-[#121212] shadow-[2px_2px_0px_#121212]'
                              : 'bg-white text-[#5C5C66] hover:text-[#121212] shadow-[1px_1px_0px_#121212]'
                          }`}
                        >
                          {day.short}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Time of Day Chips */}
              <div className="pt-2 border-t border-[#121212]/15">
                <span className="block text-[11px] font-bold text-[#5C5C66] mb-1.5">
                  Time of day (optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TIME_OF_DAY_OPTIONS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeOfDay(slot)}
                      className={`px-2.5 py-1 rounded-lg border border-[#121212] text-[11px] font-bold transition-all cursor-pointer ${
                        timeOfDay === slot
                          ? 'bg-[#8DB5F5] text-[#121212] shadow-[1.5px_1.5px_0px_#121212]'
                          : 'bg-white text-[#5C5C66] hover:text-[#121212]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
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
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border-2 border-[#121212] bg-[#F8F5EC] text-[#121212] text-xs font-bold hover:bg-[#F2EDE0] shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black hover:shadow-[3px_3px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] shadow-[2px_2px_0px_#121212] transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              <span>{submitLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/**
 * Reusable Neo-Brutalist modal for creating a new habit or editing an existing one.
 */
export const HabitFormModal: React.FC<HabitFormModalProps> = ({
  isOpen,
  habit,
  isSubmitting,
  submitError,
  onClose,
  onSubmit
}) => {
  if (!isOpen) return null

  return (
    <HabitFormDialog
      key={habit?.id ?? 'new'}
      habit={habit}
      isSubmitting={isSubmitting}
      submitError={submitError}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}
