import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MILESTONE_CATALOG } from '@shared/milestones'
import {
  Award,
  Check,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap
} from 'lucide-react'
import { Habit, HabitMilestoneItem, HabitMilestoneProgress, MilestoneTier } from '../types/habit'
import { getLocalDateString } from '../utils/schedule'
import { ArchiveIcon, ArrowLeftIcon, FlameIcon, HabitIcon } from '../components/Icons'
import { TIER_COLORS } from '../components/MilestoneCard'

export interface MilestonesPageProps {
  habits: Habit[]
}

const TIER_LABELS: Record<MilestoneTier, string> = {
  starter: 'Starter Tier',
  bronze: 'Bronze Tier',
  silver: 'Silver Tier',
  gold: 'Gold Tier',
  legend: 'Legend Tier'
}

const MILESTONE_DESCRIPTIONS: Record<string, string> = {
  streak_7: 'Complete your habit for 7 days in a row to spark early momentum and prove you can show up all week.',
  streak_30: 'Sustain a 30-day consecutive streak to turn daily effort into a dependable monthly habit.',
  streak_60: 'Reach 60 straight days to lock in an unshakeable routine that holds up through busy weeks.',
  streak_100: 'Join the Century Club with 100 consecutive days of discipline and consistent follow-through.',
  streak_365: 'Achieve a full 365-day streak to earn Kyoa’s highest honor—a complete year of mastery.'
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatMilestoneDate(dateStr?: string): string {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return dateStr
  const monthName = MONTH_NAMES[m - 1] ?? ''
  return `${monthName} ${d}, ${y}`
}

export const MilestonesPage: React.FC<MilestonesPageProps> = ({ habits }) => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const habit = habits.find((h) => h.id === id)
  const habitId = habit?.id

  const todayStr = useMemo(() => getLocalDateString(), [])
  const [progress, setProgress] = useState<HabitMilestoneProgress | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadMilestones = useCallback(async () => {
    if (!habitId) return
    setIsLoading(true)
    setError(null)
    try {
      const loaded = await window.api.milestones.listByHabit(habitId, todayStr)
      setProgress(loaded)
    } catch (err) {
      console.error('Failed to load habit milestones:', err)
      setError('Could not load milestone progress for this habit.')
    } finally {
      setIsLoading(false)
    }
  }, [habitId, todayStr])

  useEffect(() => {
    if (!habitId) {
      setProgress(null)
      return
    }

    let isMounted = true
    setIsLoading(true)
    setError(null)

    window.api.milestones
      .listByHabit(habitId, todayStr)
      .then((loaded) => {
        if (isMounted) {
          setProgress(loaded)
        }
      })
      .catch((err) => {
        console.error('Failed to load habit milestones:', err)
        if (isMounted) {
          setError('Could not load milestone progress for this habit.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [habitId, todayStr])

  const milestoneItems: HabitMilestoneItem[] = useMemo(() => {
    if (progress) {
      return progress.milestones
    }
    return MILESTONE_CATALOG.map((def) => ({
      ...def,
      achieved: false
    }))
  }, [progress])

  if (!habit) {
    return (
      <div className="w-full max-w-xl mx-auto py-16 text-center animate-in fade-in duration-200">
        <div className="bg-white border-2 border-[#121212] rounded-3xl p-8 shadow-[5px_5px_0px_#121212]">
          <span className="text-4xl mb-3 inline-block">🏆</span>
          <h2 className="text-2xl font-black font-display text-[#121212] mb-2">Habit Not Found</h2>
          <p className="text-sm text-[#5C5C66] mb-6 font-medium">
            We couldn’t find the habit for these milestones. It may have been deleted.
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
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate(`/habits/${habit.id}`)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Habit</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <div className="w-5 h-5 rounded-md bg-[#FFD15C] border border-[#121212] flex items-center justify-center shrink-0">
              <HabitIcon iconName={habit.iconName} className="w-3 h-3 text-[#121212]" />
            </div>
            <span className="text-xs font-black text-[#121212] max-w-[180px] truncate">
              {habit.title}
            </span>
          </div>

          {habit.isArchived ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C7B8F5] text-[#121212] border-2 border-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212]">
              <ArchiveIcon className="w-3.5 h-3.5 text-[#121212]" />
              <span>Archived</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F36B4F] text-white border-2 border-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212]">
              <FlameIcon className="w-3.5 h-3.5 text-white" />
              <span>{habit.streak}d Streak</span>
            </div>
          )}
        </div>
      </div>

      {/* Hero Header */}
      <div className="text-center my-6">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#5C5C66] bg-[#F2EDE0] px-3 py-1 rounded-full border border-[#121212]/30 inline-block shadow-[1px_1px_0px_#121212]">
          Milestones &amp; Trophies
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-display text-[#121212] mt-2">
          Streak Milestones Guide
        </h1>
        <p className="text-sm font-medium text-[#5C5C66] mt-1.5 max-w-2xl mx-auto">
          Learn how milestones work in Kyoa and explore every trophy you can unlock for{' '}
          <span className="font-bold text-[#121212]">{habit.title}</span>.
        </p>
      </div>

      {/* How Milestones Work Explanation Card */}
      <section className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-8 shadow-[5px_5px_0px_#121212] mb-8">
        <div className="flex items-center gap-2.5 pb-5 border-b-2 border-[#121212]/10">
          <div className="w-9 h-9 rounded-xl border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0">
            <Trophy className="w-4 h-4 text-[#121212]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black font-display text-[#121212]">
              How Milestones Work
            </h2>
            <p className="text-xs font-semibold text-[#5C5C66]">
              Milestones reward your streak consistency and permanently record your best achievements.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <div className="w-8 h-8 rounded-lg border-2 border-[#121212] bg-[#8DB5F5] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212] mb-3">
              <Zap className="w-4 h-4 text-[#121212]" />
            </div>
            <h3 className="text-sm font-black text-[#121212]">1. Build Consecutive Streaks</h3>
            <p className="text-xs font-medium text-[#5C5C66] mt-1.5 leading-relaxed">
              Log your habit on consecutive days to grow your streak. Any completed session
              (intensity level 1–4) counts toward your streak.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <div className="w-8 h-8 rounded-lg border-2 border-[#121212] bg-[#65C18C] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212] mb-3">
              <ShieldCheck className="w-4 h-4 text-[#121212]" />
            </div>
            <h3 className="text-sm font-black text-[#121212]">2. Permanent Trophy Unlocks</h3>
            <p className="text-xs font-medium text-[#5C5C66] mt-1.5 leading-relaxed">
              Once your streak hits a milestone target, that trophy is permanently unlocked for this
              habit—even if your current streak resets later.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <div className="w-8 h-8 rounded-lg border-2 border-[#121212] bg-[#C7B8F5] flex items-center justify-center shadow-[1.5px_1.5px_0px_#121212] mb-3">
              <Target className="w-4 h-4 text-[#121212]" />
            </div>
            <h3 className="text-sm font-black text-[#121212]">3. Track Your Next Target</h3>
            <p className="text-xs font-medium text-[#5C5C66] mt-1.5 leading-relaxed">
              Your progress bar always focuses on the next locked tier, showing how many more
              consecutive days you need to unlock it.
            </p>
          </div>
        </div>
      </section>

      {/* Current Progress Summary */}
      <section className="bg-[#F2EDE0] border-2 border-[#121212] rounded-3xl p-6 shadow-[4px_4px_0px_#121212] mb-8">
        {isLoading && !progress && (
          <div
            className="space-y-3 animate-pulse"
            aria-busy="true"
            aria-label="Loading milestone progress"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-44 bg-white rounded" />
              <div className="h-5 w-16 bg-white rounded-full" />
            </div>
            <div className="w-full h-3.5 bg-white rounded-full border border-[#121212]/20" />
            <div className="h-3.5 w-64 bg-white rounded" />
          </div>
        )}

        {error && !progress && (
          <div
            role="alert"
            className="p-4 bg-white rounded-2xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <p className="text-xs font-bold text-[#121212]">{error}</p>
            <button
              type="button"
              onClick={() => {
                void loadMilestones()
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[1.5px_1.5px_0px_#121212] hover:bg-[#FFE082] cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {progress && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white text-[#121212] border border-[#121212] shadow-[1px_1px_0px_#121212]">
                  {progress.unlockedCount} of {progress.totalCount} Unlocked
                </span>
                <span className="text-xs font-bold text-[#5C5C66]">
                  Current Streak: <strong className="text-[#121212]">{progress.currentStreak}d</strong> •
                  All-Time Best: <strong className="text-[#121212]">{progress.bestStreak}d</strong>
                </span>
              </div>

              <h3 className="text-lg font-black font-display text-[#121212] mt-2 flex items-center gap-2">
                {progress.nextMilestone ? (
                  <>
                    <Sparkles className="w-4 h-4 text-[#F36B4F] shrink-0" />
                    <span>Next Up: {progress.nextMilestone.rewardLabel}</span>
                  </>
                ) : (
                  <>
                    <Award className="w-4 h-4 text-[#121212] shrink-0" />
                    <span>All Milestones Mastered!</span>
                  </>
                )}
              </h3>

              <div className="mt-3 p-3.5 bg-white rounded-2xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#121212]">
                    {progress.nextMilestone ? progress.nextMilestone.title : '365-Day Legend'}
                  </span>
                  <span className="text-[#5C5C66]">
                    {progress.progressCurrent} / {progress.progressTarget} days ({progress.progressPercent}%)
                  </span>
                </div>
                <div className="w-full h-3 bg-[#EFE8DC] rounded-full border border-[#121212] overflow-hidden">
                  <div
                    className="h-full bg-[#65C18C] border-r border-[#121212] transition-all duration-300"
                    style={{ width: `${progress.progressPercent}%` }}
                  />
                </div>
                <p className="text-[11px] font-semibold text-[#5C5C66] mt-2">
                  {progress.nextMilestone
                    ? `${progress.daysRemaining} more ${progress.daysRemaining === 1 ? 'day' : 'days'} to unlock the ${progress.nextMilestone.rewardLabel}.`
                    : 'You have unlocked every streak milestone for this habit. Incredible consistency!'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* All Possible Milestones Catalog */}
      <section className="mb-8">
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <div>
            <h2 className="text-xl font-black font-display text-[#121212]">
              All Possible Milestones
            </h2>
            <p className="text-xs font-semibold text-[#5C5C66]">
              5 progressive streak tiers from your first week to a full year of mastery.
            </p>
          </div>
          <span className="text-xs font-bold text-[#5C5C66] bg-white px-3 py-1 rounded-full border-2 border-[#121212] shadow-[1.5px_1.5px_0px_#121212]">
            {MILESTONE_CATALOG.length} Total Trophies
          </span>
        </div>

        <div className="space-y-4">
          {milestoneItems.map((item) => {
            const colors = TIER_COLORS[item.tier]
            const isNextTarget = Boolean(progress?.nextMilestone?.key === item.key)
            const description =
              MILESTONE_DESCRIPTIONS[item.key] ??
              `Reach a ${item.targetDays}-day streak to earn the ${item.rewardLabel}.`

            return (
              <div
                key={item.key}
                className={`rounded-3xl border-2 border-[#121212] p-5 sm:p-6 transition-all ${
                  item.achieved
                    ? 'bg-white shadow-[4px_4px_0px_#121212]'
                    : isNextTarget
                      ? 'bg-[#FFFBF0] shadow-[4px_4px_0px_#121212]'
                      : 'bg-white/80 shadow-[3px_3px_0px_#121212]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Tier Emblem */}
                    <div
                      className={`w-14 h-14 rounded-2xl border-2 border-[#121212] flex flex-col items-center justify-center shrink-0 shadow-[2px_2px_0px_#121212] ${
                        item.achieved ? 'text-[#121212]' : 'text-[#5C5C66]'
                      }`}
                      style={{
                        backgroundColor: item.achieved
                          ? colors.badgeBg
                          : isNextTarget
                            ? colors.pillBg
                            : '#F2EDE0'
                      }}
                    >
                      {item.achieved ? (
                        <Check className="w-5 h-5 stroke-[3]" />
                      ) : isNextTarget ? (
                        <Zap className="w-5 h-5 text-[#F36B4F]" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      <span className="text-[11px] font-black leading-none mt-1">
                        {item.targetDays}d
                      </span>
                    </div>

                    {/* Details */}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-[#121212] text-[#121212]"
                          style={{ backgroundColor: colors.pillBg }}
                        >
                          {TIER_LABELS[item.tier]}
                        </span>
                        <span className="text-xs font-bold text-[#5C5C66]">{item.subtitle}</span>
                      </div>

                      <h3 className="text-lg font-black font-display text-[#121212] mt-1">
                        {item.rewardLabel}
                      </h3>

                      <p className="text-xs font-medium text-[#5C5C66] mt-1 max-w-2xl leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </div>

                  {/* Right Status Column */}
                  <div className="flex flex-col sm:items-end justify-center gap-1.5 shrink-0 sm:min-w-[165px]">
                    {item.achieved ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#65C18C] text-[#121212] border-2 border-[#121212] text-xs font-black shadow-[1.5px_1.5px_0px_#121212]">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Unlocked</span>
                        </span>
                        {item.achievedDate && (
                          <span className="text-[11px] font-bold text-[#5C5C66]">
                            Earned {formatMilestoneDate(item.achievedDate)}
                          </span>
                        )}
                      </>
                    ) : isNextTarget && progress ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFD15C] text-[#121212] border-2 border-[#121212] text-xs font-black shadow-[1.5px_1.5px_0px_#121212]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Next Target</span>
                        </span>
                        <span className="text-[11px] font-bold text-[#121212]">
                          {progress.progressCurrent} / {item.targetDays} days ({progress.daysRemaining}d left)
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2EDE0] text-[#5C5C66] border border-[#121212]/40 text-xs font-bold">
                          <Lock className="w-3 h-3" />
                          <span>Locked</span>
                        </span>
                        <span className="text-[11px] font-semibold text-[#8F8F99]">
                          Requires {item.targetDays}-day streak
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
