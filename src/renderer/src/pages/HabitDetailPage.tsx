import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { useLocation, useParams, useNavigate } from 'react-router-dom'
import { HEATMAP_THEMES } from '@shared/settings'
import {
  AppSettings,
  CompletionLevel,
  DayCompletion,
  Habit,
  HabitMilestoneProgress,
  WeekStartDay
} from '../types/habit'
import { formatDateStringUTC, getLocalDateString, parseDateStringUTC } from '../utils/schedule'
import {
  ArrowLeftIcon,
  FlameIcon,
  CheckIcon,
  HabitIcon,
  CalendarIcon,
  EditIcon,
  TrashIcon,
  ArchiveIcon,
  ArchiveRestoreIcon
} from '../components/Icons'
import { Award, TrendingUp, Info, Calendar as CalendarLucide } from 'lucide-react'
import { INTENSITY_LEVELS, IntensityPicker } from '../components/IntensityPicker'
import { MilestoneCard } from '../components/MilestoneCard'

export interface HabitDetailPageProps {
  habits: Habit[]
  settings: AppSettings
  restoringHabitId?: string | null
  onHabitUpdated?: (habit: Habit) => void
  onEditHabitRequest?: (habit: Habit) => void
  onArchiveHabitRequest?: (habit: Habit) => void
  onRestoreHabit?: (habit: Habit) => void
  onDeleteHabitRequest?: (habit: Habit, onDeleted?: () => void) => void
}

export type HeatmapViewMode = 'last12Months' | 'currentYear' | 'previousYear'

export interface DayData {
  date: Date
  dateStr: string // YYYY-MM-DD
  dayOfWeek: number // 0 (Sun) to 6 (Sat)
  isCurrentYear: boolean
  isToday: boolean
  isFuture: boolean
}

const COLOR_BG_MAP: Record<Habit['color'], string> = {
  sky: 'bg-[#8DB5F5]',
  coral: 'bg-[#F36B4F]',
  lilac: 'bg-[#C7B8F5]',
  yellow: 'bg-[#FFD15C]',
  mint: 'bg-[#65C18C]',
  peach: 'bg-[#FDBA9B]'
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_FULL_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  const dayName = DAY_LABELS[date.getUTCDay()]
  const monthName = MONTH_NAMES[date.getUTCMonth()]
  return `${dayName}, ${monthName} ${d}, ${y}`
}

function formatDateFull(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    date.getUTCDay()
  ]
  const monthName = MONTH_FULL_NAMES[date.getUTCMonth()]
  return `${dayName}, ${monthName} ${d}, ${y}`
}

function getDayOffsetInWeek(jsDay: number, weekStartDay: WeekStartDay): number {
  return weekStartDay === 'monday' ? (jsDay + 6) % 7 : jsDay
}

// Build weeks columns (7 days per column)
function buildCalendarWeeks(
  viewMode: HeatmapViewMode,
  todayStr: string,
  currentYear: number,
  weekStartDay: WeekStartDay = 'monday'
): DayData[][] {
  const today = parseDateStringUTC(todayStr)

  if (viewMode === 'last12Months') {
    const dayOffset = getDayOffsetInWeek(today.getUTCDay(), weekStartDay)
    const endOfWeek = new Date(today)
    endOfWeek.setUTCDate(today.getUTCDate() + (6 - dayOffset))

    const startOfRange = new Date(endOfWeek)
    startOfRange.setUTCDate(endOfWeek.getUTCDate() - (52 * 7 - 1))

    const weeks: DayData[][] = []
    const cur = new Date(startOfRange)
    for (let w = 0; w < 52; w++) {
      const week: DayData[] = []
      for (let d = 0; d < 7; d++) {
        const dateStr = formatDateStringUTC(cur)
        week.push({
          date: new Date(cur),
          dateStr,
          dayOfWeek: cur.getUTCDay(),
          isCurrentYear: true,
          isToday: dateStr === todayStr,
          isFuture: dateStr > todayStr
        })
        cur.setUTCDate(cur.getUTCDate() + 1)
      }
      weeks.push(week)
    }
    return weeks
  }

  const targetYear = viewMode === 'currentYear' ? currentYear : currentYear - 1
  const jan1 = new Date(Date.UTC(targetYear, 0, 1))
  const dec31 = new Date(Date.UTC(targetYear, 11, 31))

  const startOfWeek = new Date(jan1)
  startOfWeek.setUTCDate(jan1.getUTCDate() - getDayOffsetInWeek(jan1.getUTCDay(), weekStartDay))

  const endOfWeek = new Date(dec31)
  endOfWeek.setUTCDate(
    dec31.getUTCDate() + (6 - getDayOffsetInWeek(dec31.getUTCDay(), weekStartDay))
  )

  const weeks: DayData[][] = []
  const cur = new Date(startOfWeek)
  while (cur <= endOfWeek) {
    const week: DayData[] = []
    for (let d = 0; d < 7; d++) {
      const dateStr = formatDateStringUTC(cur)
      const isYear = cur.getUTCFullYear() === targetYear
      week.push({
        date: new Date(cur),
        dateStr,
        dayOfWeek: cur.getUTCDay(),
        isCurrentYear: isYear,
        isToday: dateStr === todayStr,
        isFuture: dateStr > todayStr
      })
      cur.setUTCDate(cur.getUTCDate() + 1)
    }
    weeks.push(week)
  }
  return weeks
}

// Compute month labels aligned with week columns
function getMonthLabels(weeks: DayData[][]): Array<{ col: number; label: string }> {
  const labels: Array<{ col: number; label: string }> = []
  let lastCol = -4

  for (let col = 0; col < weeks.length; col++) {
    const week = weeks[col]
    const firstOfMonthDay = week.find((d) => d.date.getUTCDate() === 1 && d.isCurrentYear)
    if (firstOfMonthDay) {
      const monthIdx = firstOfMonthDay.date.getUTCMonth()
      if (col - lastCol >= 2) {
        labels.push({ col, label: MONTH_NAMES[monthIdx] })
        lastCol = col
      }
    } else if (col === 0) {
      const validDay = week.find((d) => d.isCurrentYear) || week[0]
      labels.push({ col: 0, label: MONTH_NAMES[validDay.date.getUTCMonth()] })
      lastCol = 0
    }
  }

  return labels
}

export const HabitDetailPage: React.FC<HabitDetailPageProps> = ({
  habits,
  settings,
  restoringHabitId,
  onHabitUpdated,
  onEditHabitRequest,
  onArchiveHabitRequest,
  onRestoreHabit,
  onDeleteHabitRequest
}) => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const habit = habits.find((h) => h.id === id)
  const fromView =
    location.state && typeof location.state === 'object' && 'fromView' in location.state
      ? (location.state as { fromView?: unknown }).fromView
      : undefined
  const isArchived = Boolean(habit?.isArchived)
  const isRestoring = Boolean(habit && restoringHabitId === habit.id)
  const backView: 'active' | 'archived' =
    isArchived || fromView === 'archived' ? 'archived' : 'active'

  const themeDef = HEATMAP_THEMES[settings.heatmapTheme]
  const heatmapScale = themeDef.scale

  const todayStr = useMemo(() => getLocalDateString(), [])
  const currentYear = useMemo(() => Number.parseInt(todayStr.slice(0, 4), 10), [todayStr])
  const previousYear = currentYear - 1

  const [viewMode, setViewMode] = useState<HeatmapViewMode>(settings.defaultHeatmapView)
  useEffect(() => {
    setViewMode(settings.defaultHeatmapView)
  }, [settings.defaultHeatmapView])
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr)
  const [hoveredDay, setHoveredDay] = useState<{
    day: DayData
    entry: DayCompletion
    x: number
    y: number
  } | null>(null)

  const [completions, setCompletions] = useState<Record<string, DayCompletion>>({})
  const [milestoneProgress, setMilestoneProgress] = useState<HabitMilestoneProgress | null>(null)
  const [isLoadingMilestones, setIsLoadingMilestones] = useState(false)
  const [milestoneError, setMilestoneError] = useState<string | null>(null)
  const [isSavingDay, setIsSavingDay] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    setSaveError(null)
  }, [selectedDateStr])

  // Generate calendar weeks
  const weeks = useMemo(
    () => buildCalendarWeeks(viewMode, todayStr, currentYear, settings.weekStartDay),
    [viewMode, todayStr, currentYear, settings.weekStartDay]
  )
  const gutterDayLabels = useMemo(
    () =>
      settings.weekStartDay === 'sunday'
        ? ['', 'Mon', '', 'Wed', '', 'Fri', '']
        : ['Mon', '', 'Wed', '', 'Fri', '', ''],
    [settings.weekStartDay]
  )
  const monthLabels = useMemo(() => getMonthLabels(weeks), [weeks])
  const monthLabelMap = useMemo(() => {
    const map = new Map<number, string>()
    monthLabels.forEach((item) => map.set(item.col, item.label))
    return map
  }, [monthLabels])

  // Load completions from SQLite for the visible date range
  const habitId = habit?.id
  useEffect(() => {
    if (!habitId || weeks.length === 0) {
      return
    }

    const startDate = weeks[0][0].dateStr
    const lastWeek = weeks[weeks.length - 1]
    const endDate = lastWeek[lastWeek.length - 1].dateStr

    let isMounted = true
    window.api.completions
      .listByHabit(habitId, startDate, endDate)
      .then((loaded) => {
        if (isMounted) {
          setCompletions(loaded)
        }
      })
      .catch((error) => {
        console.error('Failed to load habit completions:', error)
      })

    return () => {
      isMounted = false
    }
  }, [habitId, weeks])

  // Load milestone progress from SQLite
  const loadMilestones = useCallback(async () => {
    if (!habitId) return
    setIsLoadingMilestones(true)
    setMilestoneError(null)
    try {
      const progress = await window.api.milestones.listByHabit(habitId, todayStr)
      setMilestoneProgress(progress)
    } catch (error) {
      console.error('Failed to load habit milestones:', error)
      setMilestoneError('Could not load milestone progress.')
    } finally {
      setIsLoadingMilestones(false)
    }
  }, [habitId, todayStr])

  const habitUpdatedAt = habit?.updatedAt
  useEffect(() => {
    if (!habitId) {
      setMilestoneProgress(null)
      return
    }

    let isMounted = true
    setIsLoadingMilestones(true)
    setMilestoneError(null)
    window.api.milestones
      .listByHabit(habitId, todayStr)
      .then((progress) => {
        if (isMounted) {
          setMilestoneProgress(progress)
        }
      })
      .catch((error) => {
        console.error('Failed to load habit milestones:', error)
        if (isMounted) {
          setMilestoneError('Could not load milestone progress.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingMilestones(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [habitId, habitUpdatedAt, todayStr])

  // Auto-scroll heatmap to the right on load or view change so today/current month is visible
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth
    }
  }, [viewMode])

  // Aggregate stats across the visible period
  const stats = useMemo(() => {
    if (!habit) {
      return {
        totalCompletions: 0,
        totalValidDays: 0,
        consistencyRate: 0,
        maxStreak: 0,
        currentStreak: 0
      }
    }

    let totalCompletions = 0
    let totalValidDays = 0
    let maxStreak = 0
    let tempStreak = 0

    // Flatten valid days in chronological order
    const orderedDays: DayData[] = []
    weeks.forEach((week) => {
      week.forEach((day) => {
        if (day.isCurrentYear) {
          orderedDays.push(day)
        }
      })
    })

    orderedDays.forEach((day) => {
      if (!day.isFuture) {
        totalValidDays++
        const entry = completions[day.dateStr]
        const isDone = entry && entry.level > 0
        if (isDone) {
          totalCompletions++
          tempStreak++
          if (tempStreak > maxStreak) maxStreak = tempStreak
        } else {
          tempStreak = 0
        }
      }
    })

    const consistencyRate =
      totalValidDays > 0 ? Math.round((totalCompletions / totalValidDays) * 100) : 0

    return {
      totalCompletions,
      totalValidDays,
      consistencyRate,
      maxStreak: Math.max(maxStreak, habit.bestStreak),
      currentStreak: habit.streak
    }
  }, [weeks, completions, habit?.bestStreak, habit?.streak])

  // Monthly distribution breakdown for selected period
  const monthlyBreakdown = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({
      name: MONTH_NAMES[i],
      fullName: MONTH_FULL_NAMES[i],
      completed: 0,
      total: 0
    }))

    weeks.forEach((week) => {
      week.forEach((day) => {
        if (day.isCurrentYear && !day.isFuture) {
          const m = day.date.getUTCMonth()
          months[m].total++
          const entry = completions[day.dateStr]
          if (entry && entry.level > 0) {
            months[m].completed++
          }
        }
      })
    })

    const maxCompleted = Math.max(...months.map((m) => m.completed), 1)
    let peakMonth = months[0]
    months.forEach((m) => {
      if (m.completed > peakMonth.completed) peakMonth = m
    })

    return { months, maxCompleted, peakMonth }
  }, [weeks, completions])

  // Selected day details
  const selectedEntry = completions[selectedDateStr] || {
    level: 0,
    count: 0,
    note: selectedDateStr > todayStr ? 'Upcoming date' : 'No activity logged'
  }
  const isSelectedToday = selectedDateStr === todayStr
  const isSelectedFuture = selectedDateStr > todayStr

  // Persist completion change to SQLite and sync local + parent state
  const persistDayCompletion = async (
    dateStr: string,
    level: CompletionLevel,
    count: number,
    note: string
  ): Promise<void> => {
    if (!habit || habit.isArchived || isSavingDay) return
    setIsSavingDay(true)
    setSaveError(null)
    try {
      const {
        habit: updatedHabit,
        completion,
        milestones: updatedMilestones
      } = await window.api.completions.upsert(
        {
          habitId: habit.id,
          date: dateStr,
          level,
          count,
          note
        },
        todayStr
      )

      setCompletions((prev) => {
        if (completion.level === 0 && !completion.note) {
          const next = { ...prev }
          delete next[dateStr]
          return next
        }
        return {
          ...prev,
          [dateStr]: completion
        }
      })

      setMilestoneProgress(updatedMilestones)
      setMilestoneError(null)
      onHabitUpdated?.(updatedHabit)
    } catch (error) {
      console.error('Failed to persist completion:', error)
      setSaveError('Could not save session intensity. Please try again.')
    } finally {
      setIsSavingDay(false)
    }
  }

  // Set activity intensity level directly on selected day (0..4)
  const handleSetDayLevel = (dateStr: string, level: CompletionLevel): void => {
    if (!habit || habit.isArchived || isSavingDay) return
    const current = completions[dateStr] || { level: 0, count: 0 }
    if (current.level === level) return

    const meta = INTENSITY_LEVELS[level]
    const presetNotes = new Set(INTENSITY_LEVELS.map((item) => item.defaultNote))
    const hasCustomNote = Boolean(current.note && !presetNotes.has(current.note))
    const nextNote = level === 0 ? '' : hasCustomNote ? current.note! : meta.defaultNote

    void persistDayCompletion(dateStr, level, meta.count, nextNote)
  }

  // Toggle selected day between completed and uncompleted using quickCheckInLevel setting
  const handleToggleDayStatus = (dateStr: string): void => {
    if (!habit || habit.isArchived || isSavingDay) return
    const current = completions[dateStr] || { level: 0, count: 0 }
    const isNowDone = current.level === 0
    const targetLevel = settings.quickCheckInLevel
    const meta = INTENSITY_LEVELS[targetLevel]
    const nextLevel: CompletionLevel = isNowDone ? targetLevel : 0
    const nextCount = isNowDone ? meta.count : 0
    const note = isNowDone ? meta.defaultNote : ''

    void persistDayCompletion(dateStr, nextLevel, nextCount, note)
  }

  // Handle today's status toggle from top bar or hero card
  const handleToggleToday = (e: React.MouseEvent): void => {
    e.stopPropagation()
    handleToggleDayStatus(todayStr)
    setSelectedDateStr(todayStr)
  }

  // Get level tooltip text
  const getLevelLabel = (level: number): string =>
    INTENSITY_LEVELS[level]?.label ?? INTENSITY_LEVELS[0].label

  // Fallback if habit is not found
  if (!habit) {
    return (
      <div className="w-full max-w-xl mx-auto py-16 text-center animate-in fade-in duration-200">
        <div className="bg-white border-2 border-[#121212] rounded-3xl p-8 shadow-[5px_5px_0px_#121212]">
          <span className="text-4xl mb-3 inline-block">🔍</span>
          <h2 className="text-2xl font-black font-display text-[#121212] mb-2">Habit Not Found</h2>
          <p className="text-sm text-[#5C5C66] mb-6 font-medium">
            The habit you are looking for does not exist or may have been deleted.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 bg-[#FFD15C] text-[#121212] font-black text-xs rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#FFE082] cursor-pointer"
          >
            Back to Habits Overview
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-5xl mx-auto py-4 animate-in fade-in duration-200">
      {/* Top Bar with Back Button & Quick Actions */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate('/', { state: { initialView: backView } })}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>{backView === 'archived' ? 'Back to Archived' : 'Back to Habits'}</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {isArchived ? (
            onRestoreHabit && (
              <button
                type="button"
                disabled={isRestoring}
                onClick={() => onRestoreHabit(habit)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#121212] bg-[#FFD15C] hover:bg-[#FFE082] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 disabled:pointer-events-none"
              >
                <ArchiveRestoreIcon className="w-3.5 h-3.5" />
                <span>{isRestoring ? 'Restoring...' : 'Restore Habit'}</span>
              </button>
            )
          ) : (
            /* Today Check-in Fast Button */
            <button
              type="button"
              disabled={isSavingDay}
              onClick={handleToggleToday}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 disabled:pointer-events-none ${
                habit.completedToday
                  ? 'bg-[#65C18C] text-[#121212]'
                  : 'bg-[#FFD15C] text-[#121212] hover:bg-[#FFE082]'
              }`}
            >
              <div className="w-3.5 h-3.5 rounded border border-[#121212] bg-white flex items-center justify-center">
                {habit.completedToday && <CheckIcon className="w-2.5 h-2.5 text-[#121212]" />}
              </div>
              <span>{habit.completedToday ? 'Today Done' : 'Check-in Today'}</span>
            </button>
          )}

          {onEditHabitRequest && (
            <button
              type="button"
              onClick={() => onEditHabitRequest(habit)}
              aria-label="Edit habit"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#FFD15C] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              <EditIcon className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}

          {!isArchived && onArchiveHabitRequest && (
            <button
              type="button"
              onClick={() => onArchiveHabitRequest(habit)}
              aria-label="Archive habit"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#C7B8F5] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              <ArchiveIcon className="w-3.5 h-3.5" />
              <span>Archive</span>
            </button>
          )}

          {onDeleteHabitRequest && (
            <button
              type="button"
              onClick={() =>
                onDeleteHabitRequest(habit, () =>
                  navigate('/', { state: { initialView: backView }, replace: true })
                )
              }
              aria-label="Delete habit"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F36B4F] hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              <TrashIcon className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Archived Read-Only Banner */}
      {isArchived && (
        <div className="mb-6 p-4 rounded-2xl bg-[#C7B8F5]/30 border-2 border-[#121212] shadow-[3px_3px_0px_#121212] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl border-2 border-[#121212] bg-[#C7B8F5] flex items-center justify-center shrink-0 shadow-[1.5px_1.5px_0px_#121212]">
              <ArchiveIcon className="w-4 h-4 text-[#121212]" />
            </div>
            <div>
              <p className="text-sm font-black text-[#121212]">
                Archived Habit — Read-Only History
              </p>
              <p className="text-xs font-semibold text-[#5C5C66]">
                This habit is paused and excluded from daily stats. Restore it anytime to log new
                sessions.
              </p>
            </div>
          </div>
          {onRestoreHabit && (
            <button
              type="button"
              disabled={isRestoring}
              onClick={() => onRestoreHabit(habit)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#121212] bg-[#FFD15C] hover:bg-[#FFE082] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer self-start sm:self-auto shrink-0 disabled:opacity-60 disabled:pointer-events-none"
            >
              <ArchiveRestoreIcon className="w-3.5 h-3.5" />
              <span>{isRestoring ? 'Restoring...' : 'Restore Habit'}</span>
            </button>
          )}
        </div>
      )}

      {/* Hero Header */}
      <div className="text-center my-6">
        <span
          className={`text-xs font-extrabold uppercase tracking-widest px-3 py-1 rounded-full inline-block shadow-[1px_1px_0px_#121212] ${
            isArchived
              ? 'text-[#121212] bg-[#C7B8F5]/50 border border-[#121212]'
              : 'text-[#5C5C66] bg-[#F2EDE0] border border-[#121212]/30'
          }`}
        >
          {isArchived ? 'Archived • Read-Only History' : 'Habit Activity & Heatmap'}
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-display text-[#121212] mt-2">
          {habit.title}
        </h1>
      </div>

      {/* Main Habit Detail Card */}
      <div className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-8 shadow-[5px_5px_0px_#121212] mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-2xl border-2 border-[#121212] ${
                COLOR_BG_MAP[habit.color] || COLOR_BG_MAP.yellow
              } flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0`}
            >
              <HabitIcon iconName={habit.iconName} className="w-7 h-7 text-[#121212]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#C7B8F5] border border-[#121212] shadow-[1px_1px_0px_#121212]">
                  {habit.category}
                </span>
                <span className="text-xs text-[#5C5C66] font-semibold">{habit.schedule}</span>
              </div>
              <p className="text-sm font-semibold text-[#121212] mt-1.5">
                {habit.description || 'Consistency is the playground of greatness.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isArchived ? (
              <div className="px-3.5 py-2 rounded-xl bg-[#C7B8F5] text-[#121212] border-2 border-[#121212] font-black text-sm flex items-center gap-1.5 shadow-[2px_2px_0px_#121212]">
                <ArchiveIcon className="w-4 h-4 text-[#121212]" />
                <span>Archived</span>
              </div>
            ) : (
              <div className="px-3.5 py-2 rounded-xl bg-[#F36B4F] text-white border-2 border-[#121212] font-black text-sm flex items-center gap-1.5 shadow-[2px_2px_0px_#121212]">
                <FlameIcon className="w-4 h-4 text-white" />
                <span>{stats.currentStreak} Days Streak</span>
              </div>
            )}
          </div>
        </div>

        {/* Highlight Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="text-[11px] font-bold text-[#5C5C66] uppercase flex items-center gap-1">
              <FlameIcon className="w-3 h-3 text-[#F36B4F]" /> Current Streak
            </span>
            <div className="text-2xl font-black font-display text-[#121212] mt-1">
              {stats.currentStreak} Days
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="text-[11px] font-bold text-[#5C5C66] uppercase flex items-center gap-1">
              <Award className="w-3 h-3 text-[#FFD15C]" /> All-Time Best
            </span>
            <div className="text-2xl font-black font-display text-[#121212] mt-1">
              {stats.maxStreak} Days
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="text-[11px] font-bold text-[#5C5C66] uppercase flex items-center gap-1">
              <CalendarIcon className="w-3 h-3 text-[#8DB5F5]" /> Total Active
            </span>
            <div className="text-2xl font-black font-display text-[#121212] mt-1">
              {stats.totalCompletions} Days
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="text-[11px] font-bold text-[#5C5C66] uppercase flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-[#65C18C]" /> Adherence Rate
            </span>
            <div className="text-2xl font-black font-display text-[#121212] mt-1">
              {stats.consistencyRate}%
            </div>
          </div>
        </div>
      </div>

      {/* GitHub-Style Calendar Heatmap Main Panel */}
      <div className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-8 shadow-[5px_5px_0px_#121212] mb-8">
        {/* Heatmap Section Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b-2 border-[#121212]/10">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg border-2 border-[#121212] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212]" style={{ backgroundColor: themeDef.accent }}>
                <CalendarLucide className="w-4 h-4 text-[#121212]" />
              </div>
              <h2 className="text-lg sm:text-xl font-black font-display text-[#121212]">
                Activity Heatmap
              </h2>
            </div>
            <p className="text-xs font-semibold text-[#5C5C66] mt-1">
              <span className="font-bold text-[#121212]">{stats.totalCompletions} completions</span> in{' '}
              {viewMode === 'last12Months'
                ? 'the last 12 months'
                : viewMode === 'currentYear'
                  ? currentYear
                  : previousYear}{' '}
              • {stats.consistencyRate}% annual consistency
            </p>
          </div>

          {/* Year / Period Selector */}
          <div className="flex items-center bg-[#F8F5EC] p-1 rounded-xl border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212] self-start md:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('last12Months')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${viewMode === 'last12Months'
                ? 'bg-[#121212] text-white'
                : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
            >
              Last 12 Mo
            </button>
            <button
              type="button"
              onClick={() => setViewMode('currentYear')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === 'currentYear'
                ? 'bg-[#121212] text-white'
                : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
            >
              {currentYear}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('previousYear')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === 'previousYear'
                ? 'bg-[#121212] text-white'
                : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
            >
              {previousYear}
            </button>
          </div>
        </div>

        {/* Heatmap Scroll Container */}
        <div className="relative mt-6">
          <div
            ref={scrollContainerRef}
            className="overflow-x-auto pb-4 pt-1 scrollbar-thin select-none"
          >
            <div className="inline-flex gap-2 min-w-max items-start">
              {/* Left Day of Week Labels Gutter */}
              <div className="flex flex-col gap-[3px] pr-1.5 shrink-0 pt-6">
                {gutterDayLabels.map((label, idx) => (
                  <div
                    key={idx}
                    className={`h-[14px] text-[10px] font-bold leading-none flex items-center ${
                      label ? 'text-[#5C5C66]' : 'text-[#8F8F99]'
                    }`}
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* 52/53 Week Columns */}
              <div className="flex gap-[3.5px]">
                {weeks.map((week, colIdx) => {
                  const monthLabel = monthLabelMap.get(colIdx)

                  return (
                    <div key={colIdx} className="flex flex-col gap-[3px]">
                      {/* Month Label Header */}
                      <div className="h-5 flex items-end relative overflow-visible">
                        {monthLabel && (
                          <span className="text-[11px] font-extrabold text-[#5C5C66] whitespace-nowrap absolute left-0 bottom-0 pointer-events-none">
                            {monthLabel}
                          </span>
                        )}
                      </div>

                      {/* 7 Days in Week (Sun to Sat) */}
                      {week.map((day) => {
                        if (!day.isCurrentYear) {
                          // Day belongs to adjacent year (render empty placeholder)
                          return <div key={day.dateStr} className="w-3.5 h-3.5 invisible" />
                        }

                        const entry = completions[day.dateStr] || { level: 0, count: 0 }
                        const isSelected = day.dateStr === selectedDateStr
                        const cellColor = day.isFuture ? '#F8F5EC' : heatmapScale[entry.level]

                        return (
                          <button
                            key={day.dateStr}
                            type="button"
                            onClick={() => {
                              setSelectedDateStr(day.dateStr)
                            }}
                            onMouseEnter={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect()
                              setHoveredDay({
                                day,
                                entry,
                                x: rect.left + rect.width / 2,
                                y: rect.top
                              })
                            }}
                            onMouseLeave={() => setHoveredDay(null)}
                            style={{ backgroundColor: cellColor }}
                            className={`w-3.5 h-3.5 rounded-[3px] border transition-all cursor-pointer relative ${day.isFuture
                              ? 'border-dashed border-[#121212]/20 opacity-50 cursor-default'
                              : 'border-[#121212]/25 hover:border-[#121212] hover:scale-125 hover:z-20'
                              } ${day.isToday
                                ? 'border-[#121212] ring-2 ring-[#FFD15C] ring-offset-1 z-10'
                                : ''
                              } ${isSelected
                                ? 'border-[#121212] ring-2 ring-[#121212] ring-offset-1 scale-110 z-20 shadow-[1px_1px_0px_#121212]'
                                : ''
                              }`}
                            aria-label={`${formatDateDisplay(day.dateStr)}: ${entry.count} completions`}
                          />
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Floating Hover Tooltip */}
          {hoveredDay && (
            <div
              className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-full mb-2 bg-[#121212] text-white px-3 py-2 rounded-xl border-2 border-[#FFD15C] shadow-[3px_3px_0px_#121212] text-xs font-bold whitespace-nowrap transition-all"
              style={{ left: hoveredDay.x, top: hoveredDay.y - 8 }}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black inline-block"
                  style={{
                    backgroundColor: hoveredDay.day.isFuture
                      ? '#EFE8DC'
                      : heatmapScale[hoveredDay.entry.level]
                  }}
                />
                <span className="text-[#FFD15C]">
                  {hoveredDay.day.isFuture
                    ? 'Upcoming Day'
                    : getLevelLabel(hoveredDay.entry.level)}
                </span>
                {hoveredDay.day.isToday && (
                  <span className="text-[10px] bg-[#FFD15C] text-[#121212] px-1.5 py-0.2 rounded-full font-black">
                    TODAY
                  </span>
                )}
              </div>
              <div className="text-[11px] text-gray-200">
                {formatDateDisplay(hoveredDay.day.dateStr)}
              </div>
              {hoveredDay.entry.note && (
                <div className="text-[10px] text-gray-400 font-normal mt-0.5 max-w-[200px] truncate">
                  {hoveredDay.entry.note}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Heatmap Footer: Legend & Guide */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t-2 border-[#121212]/10 mt-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#5C5C66]">
            <Info className="w-3.5 h-3.5 text-[#121212]" />
            <span>
              {isArchived
                ? 'Click any day to inspect past logged sessions (read-only while archived).'
                : 'Click any day to inspect details or log past sessions.'}
            </span>
          </div>

          {/* Heatmap Level Swatch Legend */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs font-bold text-[#5C5C66]">Less</span>
            <div className="flex items-center gap-1">
              {heatmapScale.map((color, idx) => (
                <div
                  key={idx}
                  title={`Level ${idx}: ${getLevelLabel(idx)}`}
                  style={{ backgroundColor: color }}
                  className="w-3.5 h-3.5 rounded-[3px] border border-[#121212]/30 shadow-[0.5px_0.5px_0px_#121212]"
                />
              ))}
            </div>
            <span className="text-xs font-bold text-[#5C5C66]">More</span>
          </div>
        </div>

        {/* Selected Day Inspector & Quick Log Drawer */}
        <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[3px_3px_0px_#121212]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5C5C66]">
                  Selected Day
                </span>
                {isSelectedToday && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FFD15C] text-[#121212] border border-[#121212] text-[10px] font-black shadow-[1px_1px_0px_#121212]">
                    TODAY
                  </span>
                )}
                {isSelectedFuture && (
                  <span className="px-2 py-0.5 rounded-full bg-[#EFE8DC] text-[#5C5C66] border border-[#121212]/30 text-[10px] font-bold">
                    UPCOMING
                  </span>
                )}
              </div>

              <h3 className="text-lg font-black font-display text-[#121212] mt-0.5">
                {formatDateFull(selectedDateStr)}
              </h3>

              <div className="flex items-center gap-2 mt-2">
                <span
                  className="w-3 h-3 rounded-sm border border-[#121212]"
                  style={{ backgroundColor: heatmapScale[selectedEntry.level] }}
                />
                <span className="text-xs font-bold text-[#121212]">
                  {getLevelLabel(selectedEntry.level)}
                </span>
                <span className="text-xs text-[#5C5C66]">•</span>
                <span className="text-xs text-[#5C5C66] font-medium">
                  {selectedEntry.note || 'No notes for this date.'}
                </span>
              </div>
            </div>

            {/* Direct 5-Swatch Intensity Picker for Selected Day */}
            {isArchived ? (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#F2EDE0] border-2 border-[#121212]/40 text-xs font-bold text-[#5C5C66]">
                <ArchiveIcon className="w-3.5 h-3.5 text-[#121212] shrink-0" />
                <span>Read-only while archived. Restore to log sessions.</span>
              </div>
            ) : !isSelectedFuture ? (
              <div className="flex flex-col sm:items-end gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C5C66]">
                    Session Intensity
                  </span>
                  {isSavingDay && (
                    <span className="text-[11px] font-bold text-[#5C5C66]">Saving...</span>
                  )}
                </div>
                <IntensityPicker
                  value={selectedEntry.level}
                  onChange={(level) => handleSetDayLevel(selectedDateStr, level)}
                  disabled={isSavingDay}
                  heatmapTheme={settings.heatmapTheme}
                />
              </div>
            ) : (
              <div className="text-xs font-bold text-[#8F8F99] italic">
                Future routines will activate on their scheduled date.
              </div>
            )}
          </div>

          {saveError && (
            <div
              role="alert"
              className="mt-3 px-3 py-2 rounded-xl bg-[#F36B4F]/15 border-2 border-[#121212] text-xs font-bold text-[#121212] shadow-[2px_2px_0px_#121212]"
            >
              {saveError}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Breakdown & Streak Analytics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Monthly Activity Bars (2 Cols) */}
        <div className="md:col-span-2 bg-white border-2 border-[#121212] rounded-3xl p-6 shadow-[4px_4px_0px_#121212]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212]">
                <TrendingUp className="w-4 h-4 text-[#121212]" />
              </div>
              <h3 className="font-bold text-sm text-[#121212]">
                Monthly Breakdown ({viewMode === 'previousYear' ? previousYear : currentYear})
              </h3>
            </div>
            <div className="text-xs font-bold text-[#5C5C66] flex items-center gap-1 bg-[#F8F5EC] px-2.5 py-1 rounded-lg border border-[#121212]/20">
              <Award className="w-3.5 h-3.5 text-[#FFD15C]" />
              <span>Peak: {monthlyBreakdown.peakMonth.name} ({monthlyBreakdown.peakMonth.completed}d)</span>
            </div>
          </div>

          {/* Bar Chart Grid */}
          <div className="grid grid-cols-12 gap-1.5 sm:gap-2 items-end h-32 pt-4 px-1 border-b border-[#121212]/10">
            {monthlyBreakdown.months.map((m) => {
              const heightPct =
                m.total > 0
                  ? Math.max(10, Math.round((m.completed / monthlyBreakdown.maxCompleted) * 100))
                  : 5
              const isPeak = m.name === monthlyBreakdown.peakMonth.name

              return (
                <div key={m.name} className="flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] font-extrabold text-[#5C5C66] opacity-0 group-hover:opacity-100 transition-opacity mb-1">
                    {m.completed}
                  </span>
                  <div
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: isPeak
                        ? '#FFD15C'
                        : m.completed > 0
                          ? themeDef.accent
                          : '#EFE8DC'
                    }}
                    className={`w-full rounded-t-md border-2 border-[#121212] transition-all group-hover:scale-105 ${
                      isPeak ? 'shadow-[1px_1px_0px_#121212]' : ''
                    }`}
                  />
                  <span className="text-[10px] font-bold text-[#5C5C66] mt-1.5">{m.name}</span>
                </div>
              )
            })}
          </div>
          <div className="text-[11px] text-[#5C5C66] font-medium mt-3 text-center sm:text-left">
            Hover over any month to compare completed habit sessions across the year.
          </div>
        </div>

        {/* Milestone & Trophy Card (1 Col) */}
        <MilestoneCard
          progress={milestoneProgress}
          isLoading={isLoadingMilestones}
          error={milestoneError}
          onRetry={() => {
            void loadMilestones()
          }}
          onViewMilestones={() => navigate(`/habits/${habit.id}/milestones`)}
        />
      </div>
    </div>
  )
}
