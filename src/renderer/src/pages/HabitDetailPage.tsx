import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Habit } from '../types/habit'
import { getScheduledJsDays, getWeeklyTarget } from '../utils/schedule'
import {
  ArrowLeftIcon,
  FlameIcon,
  CheckIcon,
  HabitIcon,
  Flower2,
  CalendarIcon,
  ChevronRightIcon
} from '../components/Icons'
import { Award, TrendingUp, Info, RotateCcw, Calendar as CalendarLucide, Zap } from 'lucide-react'

export interface HabitDetailPageProps {
  habits: Habit[]
  onToggleComplete?: (id: string, e: React.MouseEvent) => void
}

export type HeatmapViewMode = 'last12Months' | '2026' | '2025'
export type HeatmapTheme = 'mint' | 'accent'

export interface DayData {
  date: Date
  dateStr: string // YYYY-MM-DD
  dayOfWeek: number // 0 (Sun) to 6 (Sat)
  isCurrentYear: boolean
  isToday: boolean
  isFuture: boolean
}

export interface DayCompletion {
  level: 0 | 1 | 2 | 3 | 4
  count: number
  note?: string
}

// 5-level color scales matching design specs
const MINT_SCALE: [string, string, string, string, string] = [
  '#EFE8DC', // Level 0 (Empty light cream)
  '#C6E7D1', // Level 1 (Soft mint)
  '#8CD5A6', // Level 2 (Medium mint)
  '#50B47A', // Level 3 (Vibrant green)
  '#2A7E4F' // Level 4 (Deep solid forest green)
]

const ACCENT_SCALES: Record<Habit['color'], [string, string, string, string, string]> = {
  sky: ['#EFE8DC', '#C5DBFB', '#8DB5F5', '#578EE5', '#245CB3'],
  coral: ['#EFE8DC', '#FDC7BB', '#F7917C', '#F36B4F', '#C53F24'],
  lilac: ['#EFE8DC', '#E4DCFB', '#C7B8F5', '#A38BF0', '#6B49C8'],
  yellow: ['#EFE8DC', '#FFEAA8', '#FFD15C', '#F5B827', '#B8820B'],
  mint: ['#EFE8DC', '#C6E7D1', '#8CD5A6', '#50B47A', '#2A7E4F'],
  peach: ['#EFE8DC', '#FDE0D3', '#FDBA9B', '#F88C64', '#C94E21']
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

// Reference date for current runtime (2026-11-16)
const CURRENT_DATE_STR = '2026-11-16'

// Deterministic hash for reproducible pseudo-random data per habit
function hashString(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

function formatDateString(d: Date): string {
  const year = d.getUTCFullYear()
  const month = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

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

// Generate deterministic historical completion data for 2025 and 2026
function generateInitialCompletions(habit: Habit): Record<string, DayCompletion> {
  const result: Record<string, DayCompletion> = {}
  const today = new Date(Date.UTC(2026, 10, 16)) // 2026-11-16

  for (let offset = -700; offset <= 50; offset++) {
    const d = new Date(today)
    d.setUTCDate(today.getUTCDate() + offset)
    const dateStr = formatDateString(d)
    const dayOfWeek = d.getUTCDay()
    const isFuture = offset > 0
    const isToday = offset === 0

    if (isFuture) {
      result[dateStr] = { level: 0, count: 0, note: 'Upcoming scheduled routine' }
      continue
    }

    if (isToday) {
      result[dateStr] = {
        level: habit.completedToday ? 3 : 0,
        count: habit.completedToday ? 1 : 0,
        note: habit.completedToday
          ? 'Completed today! Streak continued.'
          : 'Pending for today • Click to complete'
      }
      continue
    }

    // Last 7 days sync (offset -6 to -1)
    if (offset >= -6 && offset < 0) {
      const idx = 6 + offset
      const isDone = habit.last7Days[idx] ?? false
      const hVal = hashString(habit.id + dateStr)
      const lvl = (isDone ? ((hVal % 3) + 2) : 0) as 0 | 1 | 2 | 3 | 4
      result[dateStr] = {
        level: lvl,
        count: isDone ? 1 : 0,
        note: isDone ? 'Target routine completed' : 'Rest day'
      }
      continue
    }

    // Current streak sync
    const streakStartOffset = habit.completedToday ? -(habit.streak - 1) : -habit.streak
    if (offset >= streakStartOffset && offset < 0) {
      const hVal = hashString(habit.id + dateStr)
      const lvl = (((hVal % 3) + 2) as 2 | 3 | 4)
      result[dateStr] = {
        level: lvl,
        count: 1,
        note: 'Active streak session'
      }
      continue
    }

    // Rest day immediately preceding current streak
    if (offset === streakStartOffset - 1) {
      result[dateStr] = { level: 0, count: 0, note: 'Rest day' }
      continue
    }

    // All-time best streak window in early/mid 2026
    const bestStreakStart = -190
    if (offset >= bestStreakStart && offset < bestStreakStart + habit.bestStreak) {
      const hVal = hashString(habit.id + dateStr)
      const lvl = (((hVal % 2) + 3) as 3 | 4)
      result[dateStr] = {
        level: lvl,
        count: 1,
        note: 'Record streak session'
      }
      continue
    }

    // General schedule adherence
    const hVal = hashString(habit.id + dateStr)
    const rand = (hVal % 100) / 100
    const weeklyTarget = getWeeklyTarget(habit)
    const scheduledDays = getScheduledJsDays(habit)
    let prob = 0.6
    if (habit.frequency?.type === 'daily' || habit.schedule.includes('Every day') || habit.schedule.includes('Daily')) {
      prob = 0.88
    } else if (scheduledDays && scheduledDays.length > 0) {
      prob = scheduledDays.includes(dayOfWeek) ? 0.92 : 0.08
    } else if (weeklyTarget !== null) {
      prob = Math.min(0.95, (weeklyTarget / 7) * 1.1)
    }

    if (rand < prob) {
      const level = (((hVal % 4) + 1) as 1 | 2 | 3 | 4)
      result[dateStr] = {
        level,
        count: level > 2 ? 2 : 1,
        note: 'Regular scheduled session'
      }
    } else {
      result[dateStr] = {
        level: 0,
        count: 0,
        note: 'Rest / Missed day'
      }
    }
  }

  return result
}

// Build weeks columns (7 days per column, Sun to Sat)
function buildCalendarWeeks(viewMode: HeatmapViewMode): DayData[][] {
  const today = new Date(Date.UTC(2026, 10, 16)) // 2026-11-16

  if (viewMode === 'last12Months') {
    const dayOfWeek = today.getUTCDay()
    const endSaturday = new Date(today)
    endSaturday.setUTCDate(today.getUTCDate() + (6 - dayOfWeek))

    const startSunday = new Date(endSaturday)
    startSunday.setUTCDate(endSaturday.getUTCDate() - (52 * 7 - 1))

    const weeks: DayData[][] = []
    const cur = new Date(startSunday)
    for (let w = 0; w < 52; w++) {
      const week: DayData[] = []
      for (let d = 0; d < 7; d++) {
        const dateStr = formatDateString(cur)
        week.push({
          date: new Date(cur),
          dateStr,
          dayOfWeek: cur.getUTCDay(),
          isCurrentYear: true,
          isToday: dateStr === CURRENT_DATE_STR,
          isFuture: cur > today
        })
        cur.setUTCDate(cur.getUTCDate() + 1)
      }
      weeks.push(week)
    }
    return weeks
  }

  const targetYear = viewMode === '2026' ? 2026 : 2025
  const jan1 = new Date(Date.UTC(targetYear, 0, 1))
  const dec31 = new Date(Date.UTC(targetYear, 11, 31))

  const startSunday = new Date(jan1)
  startSunday.setUTCDate(jan1.getUTCDate() - jan1.getUTCDay())

  const endSaturday = new Date(dec31)
  endSaturday.setUTCDate(dec31.getUTCDate() + (6 - dec31.getUTCDay()))

  const weeks: DayData[][] = []
  const cur = new Date(startSunday)
  while (cur <= endSaturday) {
    const week: DayData[] = []
    for (let d = 0; d < 7; d++) {
      const dateStr = formatDateString(cur)
      const isYear = cur.getUTCFullYear() === targetYear
      week.push({
        date: new Date(cur),
        dateStr,
        dayOfWeek: cur.getUTCDay(),
        isCurrentYear: isYear,
        isToday: dateStr === CURRENT_DATE_STR,
        isFuture: cur > today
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
  onToggleComplete
}) => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const habit = habits.find((h) => h.id === id)

  const [viewMode, setViewMode] = useState<HeatmapViewMode>('2026')
  const [colorTheme, setColorTheme] = useState<HeatmapTheme>('mint')
  const [selectedDateStr, setSelectedDateStr] = useState<string>(CURRENT_DATE_STR)
  const [hoveredDay, setHoveredDay] = useState<{
    day: DayData
    entry: DayCompletion
    x: number
    y: number
  } | null>(null)

  // Local completion store initialized deterministically if habit exists
  const [completions, setCompletions] = useState<Record<string, DayCompletion>>(() =>
    habit ? generateInitialCompletions(habit) : {}
  )

  // Re-initialize completions if habit id changes
  useEffect(() => {
    if (habit) {
      setCompletions(generateInitialCompletions(habit))
    }
  }, [habit?.id])

  // Auto-scroll heatmap to the right on load or view change so today/current month is visible
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth
    }
  }, [viewMode])

  // Sync today's completion when habit prop changes
  useEffect(() => {
    if (!habit) return
    setCompletions((prev) => {
      const current = prev[CURRENT_DATE_STR]
      const expectedLevel = habit.completedToday ? (current?.level && current.level > 0 ? current.level : 3) : 0
      if (current?.level === expectedLevel) return prev
      return {
        ...prev,
        [CURRENT_DATE_STR]: {
          level: expectedLevel as 0 | 1 | 2 | 3 | 4,
          count: habit.completedToday ? 1 : 0,
          note: habit.completedToday
            ? 'Completed today! Streak continued.'
            : 'Pending for today • Click to complete'
        }
      }
    })
  }, [habit?.completedToday])

  // Generate calendar weeks
  const weeks = useMemo(() => buildCalendarWeeks(viewMode), [viewMode])
  const monthLabels = useMemo(() => getMonthLabels(weeks), [weeks])
  const monthLabelMap = useMemo(() => {
    const map = new Map<number, string>()
    monthLabels.forEach((item) => map.set(item.col, item.label))
    return map
  }, [monthLabels])

  // Active color palette
  const activeScale = useMemo(() => {
    if (!habit) return MINT_SCALE
    return colorTheme === 'mint' ? MINT_SCALE : ACCENT_SCALES[habit.color] || MINT_SCALE
  }, [colorTheme, habit?.color])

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
    let currentPeriodStreak = 0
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

    // Compute active streak backwards from today
    let checkDate = new Date(Date.UTC(2026, 10, 16))
    while (true) {
      const dStr = formatDateString(checkDate)
      const entry = completions[dStr]
      if (entry && entry.level > 0) {
        currentPeriodStreak++
        checkDate.setUTCDate(checkDate.getUTCDate() - 1)
      } else {
        break
      }
    }

    const consistencyRate =
      totalValidDays > 0 ? Math.round((totalCompletions / totalValidDays) * 100) : 0

    return {
      totalCompletions,
      totalValidDays,
      consistencyRate,
      maxStreak: Math.max(maxStreak, habit.bestStreak),
      currentStreak: currentPeriodStreak > 0 ? currentPeriodStreak : habit.streak
    }
  }, [weeks, completions, habit?.bestStreak, habit?.streak])

  // Monthly distribution breakdown for 2026/selected year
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
    note: selectedDateStr > CURRENT_DATE_STR ? 'Upcoming date' : 'No activity logged'
  }
  const isSelectedToday = selectedDateStr === CURRENT_DATE_STR
  const isSelectedFuture = selectedDateStr > CURRENT_DATE_STR

  // Cycle activity level on selected day (0 -> 1 -> 2 -> 3 -> 4 -> 0)
  const handleCycleDayLevel = (dateStr: string) => {
    setCompletions((prev) => {
      const current = prev[dateStr] || { level: 0, count: 0 }
      const nextLevel = (((current.level + 1) % 5) as 0 | 1 | 2 | 3 | 4)
      const nextCount = nextLevel === 0 ? 0 : nextLevel >= 3 ? 2 : 1
      let note = 'Session updated'
      if (nextLevel === 0) note = 'Rest day'
      else if (nextLevel === 1) note = 'Light session completed'
      else if (nextLevel === 2) note = 'Target routine completed'
      else if (nextLevel === 3) note = 'Strong session completed'
      else if (nextLevel === 4) note = 'Peak milestone session!'

      return {
        ...prev,
        [dateStr]: {
          level: nextLevel,
          count: nextCount,
          note
        }
      }
    })
  }

  // Toggle selected day between completed and uncompleted
  const handleToggleDayStatus = (dateStr: string) => {
    if (!habit) return
    setCompletions((prev) => {
      const current = prev[dateStr] || { level: 0, count: 0 }
      const isNowDone = current.level === 0
      const nextLevel = (isNowDone ? 3 : 0) as 0 | 1 | 2 | 3 | 4
      return {
        ...prev,
        [dateStr]: {
          level: nextLevel,
          count: isNowDone ? 1 : 0,
          note: isNowDone ? 'Routine completed!' : 'Rest / Missed'
        }
      }
    })

    // If today is toggled, also notify parent if available
    if (dateStr === CURRENT_DATE_STR && onToggleComplete) {
      onToggleComplete(habit.id, { stopPropagation: () => {} } as React.MouseEvent)
    }
  }

  // Handle today's status toggle from top bar or hero card
  const handleToggleToday = (e: React.MouseEvent) => {
    e.stopPropagation()
    handleToggleDayStatus(CURRENT_DATE_STR)
    setSelectedDateStr(CURRENT_DATE_STR)
  }

  // Get level tooltip text
  const getLevelLabel = (level: number) => {
    switch (level) {
      case 1:
        return '1 session (Light)'
      case 2:
        return 'Target met (Regular)'
      case 3:
        return 'Strong session (Active)'
      case 4:
        return 'Milestone session (Peak)'
      default:
        return 'No activity (Rest)'
    }
  }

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
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Habits</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Today Check-in Fast Button */}
          <button
            type="button"
            onClick={handleToggleToday}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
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

          <div className="flex items-center gap-2 text-xs font-bold text-[#5C5C66] bg-white px-2.5 py-1.5 rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="w-2 h-2 rounded-full bg-[#65C18C] border border-[#121212]" />
            <span>Habit #{habit.id.slice(-4)}</span>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <div className="text-center my-6">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#5C5C66] bg-[#F2EDE0] px-3 py-1 rounded-full border border-[#121212]/30 inline-block shadow-[1px_1px_0px_#121212]">
          Habit Activity & Heatmap
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-display text-[#121212] mt-2">
          {habit.title}
        </h1>
      </div>

      {/* Main Habit Detail Card */}
      <div className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-8 shadow-[5px_5px_0px_#121212] mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0">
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
            <div className="px-3.5 py-2 rounded-xl bg-[#F36B4F] text-white border-2 border-[#121212] font-black text-sm flex items-center gap-1.5 shadow-[2px_2px_0px_#121212]">
              <FlameIcon className="w-4 h-4 text-white" />
              <span>{stats.currentStreak} Days Streak</span>
            </div>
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
              <div className="w-7 h-7 rounded-lg border-2 border-[#121212] bg-[#65C18C] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212]">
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
                : viewMode === '2026'
                  ? '2026'
                  : '2025'}{' '}
              • {stats.consistencyRate}% annual consistency
            </p>
          </div>

          {/* View Mode & Theme Switchers */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Color Palette Toggle: GitHub Mint vs Habit Accent */}
            <div className="flex items-center bg-[#F8F5EC] p-1 rounded-xl border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212]">
              <button
                type="button"
                onClick={() => setColorTheme('mint')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  colorTheme === 'mint'
                    ? 'bg-[#121212] text-white'
                    : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
                title="Classic GitHub Mint Green"
              >
                Mint
              </button>
              <button
                type="button"
                onClick={() => setColorTheme('accent')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer capitalize ${
                  colorTheme === 'accent'
                    ? 'bg-[#121212] text-white'
                    : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
                title={`Habit Accent Color (${habit.color})`}
              >
                {habit.color}
              </button>
            </div>

            {/* Year / Period Selector */}
            <div className="flex items-center bg-[#F8F5EC] p-1 rounded-xl border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212]">
              <button
                type="button"
                onClick={() => setViewMode('last12Months')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'last12Months'
                    ? 'bg-[#121212] text-white'
                    : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
              >
                Last 12 Mo
              </button>
              <button
                type="button"
                onClick={() => setViewMode('2026')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === '2026'
                    ? 'bg-[#121212] text-white'
                    : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
              >
                2026
              </button>
              <button
                type="button"
                onClick={() => setViewMode('2025')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === '2025'
                    ? 'bg-[#121212] text-white'
                    : 'text-[#5C5C66] hover:text-[#121212]'
                }`}
              >
                2025
              </button>
            </div>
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
                <div className="h-[14px] text-[10px] font-bold text-[#8F8F99] leading-none flex items-center">
                  {/* Sun empty */}
                </div>
                <div className="h-[14px] text-[10px] font-bold text-[#5C5C66] leading-none flex items-center">
                  Mon
                </div>
                <div className="h-[14px] text-[10px] font-bold text-[#8F8F99] leading-none flex items-center">
                  {/* Tue empty */}
                </div>
                <div className="h-[14px] text-[10px] font-bold text-[#5C5C66] leading-none flex items-center">
                  Wed
                </div>
                <div className="h-[14px] text-[10px] font-bold text-[#8F8F99] leading-none flex items-center">
                  {/* Thu empty */}
                </div>
                <div className="h-[14px] text-[10px] font-bold text-[#5C5C66] leading-none flex items-center">
                  Fri
                </div>
                <div className="h-[14px] text-[10px] font-bold text-[#8F8F99] leading-none flex items-center">
                  {/* Sat empty */}
                </div>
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
                        const cellColor = day.isFuture ? '#F8F5EC' : activeScale[entry.level]

                        return (
                          <button
                            key={day.dateStr}
                            type="button"
                            onClick={() => {
                              setSelectedDateStr(day.dateStr)
                            }}
                            onDoubleClick={() => {
                              if (!day.isFuture) handleCycleDayLevel(day.dateStr)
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
                            className={`w-3.5 h-3.5 rounded-[3px] border transition-all cursor-pointer relative ${
                              day.isFuture
                                ? 'border-dashed border-[#121212]/20 opacity-50 cursor-default'
                                : 'border-[#121212]/25 hover:border-[#121212] hover:scale-125 hover:z-20'
                            } ${
                              day.isToday
                                ? 'border-[#121212] ring-2 ring-[#FFD15C] ring-offset-1 z-10'
                                : ''
                            } ${
                              isSelected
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
                      : activeScale[hoveredDay.entry.level]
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
            <span>Click any day to inspect details or log past sessions.</span>
          </div>

          {/* Heatmap Level Swatch Legend */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs font-bold text-[#5C5C66]">Less</span>
            <div className="flex items-center gap-1">
              {activeScale.map((color, idx) => (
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
                  style={{ backgroundColor: activeScale[selectedEntry.level] }}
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

            {/* Quick Actions for Selected Day */}
            {!isSelectedFuture ? (
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => handleCycleDayLevel(selectedDateStr)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer whitespace-nowrap"
                  title="Cycle completion level from 0 to 4"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Cycle Level ({selectedEntry.level}/4)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleDayStatus(selectedDateStr)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer whitespace-nowrap ${
                    selectedEntry.level > 0
                      ? 'bg-[#65C18C] text-[#121212] hover:bg-[#58b07d]'
                      : 'bg-[#FFD15C] text-[#121212] hover:bg-[#ffd978]'
                  }`}
                >
                  <div className="w-3.5 h-3.5 rounded border border-[#121212] bg-white flex items-center justify-center">
                    {selectedEntry.level > 0 && <CheckIcon className="w-2.5 h-2.5 text-[#121212]" />}
                  </div>
                  <span>{selectedEntry.level > 0 ? 'Mark Incomplete' : 'Mark Completed'}</span>
                </button>
              </div>
            ) : (
              <div className="text-xs font-bold text-[#8F8F99] italic">
                Future routines will activate on their scheduled date.
              </div>
            )}
          </div>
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
              <h3 className="font-bold text-sm text-[#121212]">Monthly Breakdown (2026)</h3>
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
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-md border-2 border-[#121212] transition-all group-hover:scale-105 ${
                      isPeak
                        ? 'bg-[#FFD15C] shadow-[1px_1px_0px_#121212]'
                        : m.completed > 0
                          ? 'bg-[#65C18C]'
                          : 'bg-[#EFE8DC]'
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

        {/* Milestone & Mascot Card (1 Col) */}
        <div className="bg-[#F2EDE0] border-2 border-[#121212] rounded-3xl p-6 shadow-[4px_4px_0px_#121212] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[2px_2px_0px_#121212]">
                <Flower2 className="w-5 h-5 text-[#121212]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#121212]">Next Milestone</h4>
                <p className="text-xs text-[#5C5C66]">Consistent Action</p>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-2xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] my-3">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="flex items-center gap-1 text-[#121212]">
                  <Zap className="w-3.5 h-3.5 text-[#F36B4F]" /> 30-Day Streak
                </span>
                <span className="text-[#5C5C66]">
                  {Math.min(30, stats.currentStreak)} / 30
                </span>
              </div>
              <div className="w-full h-3 bg-[#EFE8DC] rounded-full border border-[#121212] overflow-hidden">
                <div
                  className="h-full bg-[#65C18C] border-r border-[#121212] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((stats.currentStreak / 30) * 100))}%`
                  }}
                />
              </div>
              <p className="text-[11px] font-semibold text-[#5C5C66] mt-2">
                {stats.currentStreak >= 30
                  ? '🎉 30-Day Milestone reached! Outstanding dedication!'
                  : `${30 - stats.currentStreak} more days to reach the 30-Day Bronze Trophy!`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full mt-4 py-2 px-4 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Return to Habits Overview</span>
            <ChevronRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
