import React from 'react'
import { Award, Check, Lock, RefreshCw, Sparkles, Zap } from 'lucide-react'
import { HabitMilestoneProgress, MilestoneTier } from '../types/habit'
import { ChevronRightIcon, Flower2 } from './Icons'

export interface MilestoneCardProps {
  progress: HabitMilestoneProgress | null
  isLoading: boolean
  error: string | null
  onRetry: () => void
  onViewMilestones: () => void
}

export const TIER_COLORS: Record<MilestoneTier, { badgeBg: string; pillBg: string }> = {
  starter: { badgeBg: '#8DB5F5', pillBg: '#E6F0FD' },
  bronze: { badgeBg: '#F6B17A', pillBg: '#FDF0E4' },
  silver: { badgeBg: '#D8DDE6', pillBg: '#F1F3F7' },
  gold: { badgeBg: '#FFD15C', pillBg: '#FFF6DB' },
  legend: { badgeBg: '#C7B8F5', pillBg: '#F2EEFD' }
}

export const MilestoneCard: React.FC<MilestoneCardProps> = ({
  progress,
  isLoading,
  error,
  onRetry,
  onViewMilestones
}) => {
  const activeTier: MilestoneTier = progress?.nextMilestone?.tier ?? 'legend'
  const headerAccent = TIER_COLORS[activeTier].badgeBg

  return (
    <div className="bg-[#F2EDE0] border-2 border-[#121212] rounded-3xl p-6 shadow-[4px_4px_0px_#121212] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl border-2 border-[#121212] flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0"
              style={{ backgroundColor: headerAccent }}
            >
              {progress && !progress.nextMilestone ? (
                <Award className="w-5 h-5 text-[#121212]" />
              ) : (
                <Flower2 className="w-5 h-5 text-[#121212]" />
              )}
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#121212]">
                {progress && !progress.nextMilestone ? 'All Milestones Mastered' : 'Next Milestone'}
              </h4>
              <p className="text-xs text-[#5C5C66]">
                {progress?.nextMilestone?.subtitle ??
                  (progress ? 'Year of Mastery Complete' : 'Streak Progression')}
              </p>
            </div>
          </div>

          {progress && (
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-[#121212] border border-[#121212] shadow-[1px_1px_0px_#121212] shrink-0">
              {progress.unlockedCount}/{progress.totalCount}
            </span>
          )}
        </div>

        {/* Loading State */}
        {isLoading && !progress && (
          <div
            className="p-3.5 bg-white rounded-2xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] my-3 space-y-2.5 animate-pulse"
            aria-busy="true"
            aria-label="Loading milestones"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-28 bg-[#EFE8DC] rounded" />
              <div className="h-3.5 w-12 bg-[#EFE8DC] rounded" />
            </div>
            <div className="w-full h-3 bg-[#EFE8DC] rounded-full border border-[#121212]/20" />
            <div className="h-3 w-40 bg-[#EFE8DC] rounded" />
          </div>
        )}

        {/* Error State */}
        {error && !progress && (
          <div
            role="alert"
            className="p-3.5 bg-white rounded-2xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] my-3"
          >
            <p className="text-xs font-bold text-[#121212] mb-2">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[1.5px_1.5px_0px_#121212] hover:bg-[#FFE082] cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loaded Progress State */}
        {progress && (
          <>
            {progress.newlyUnlocked.length > 0 && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-[#65C18C] border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex items-center gap-1.5 text-xs font-black text-[#121212]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Unlocked:{' '}
                  {progress.newlyUnlocked.map((item) => item.rewardLabel).join(', ')}!
                </span>
              </div>
            )}

            <div className="p-3.5 bg-white rounded-2xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] my-3">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="flex items-center gap-1 text-[#121212]">
                  <Zap className="w-3.5 h-3.5 text-[#F36B4F]" />
                  {progress.nextMilestone ? progress.nextMilestone.title : '365-Day Legend'}
                </span>
                <span className="text-[#5C5C66]">
                  {progress.progressCurrent} / {progress.progressTarget}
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
                  ? `${progress.daysRemaining} more ${progress.daysRemaining === 1 ? 'day' : 'days'} to reach the ${progress.nextMilestone.rewardLabel}!`
                  : 'All streak milestones unlocked! Outstanding dedication!'}
              </p>
            </div>

            {/* Permanent Trophy Shelf */}
            <div className="mt-3">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#5C5C66] mb-1.5">
                Trophy Shelf
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {progress.milestones.map((item) => {
                  const colors = TIER_COLORS[item.tier]
                  const tooltip = item.achieved
                    ? `${item.rewardLabel} — Unlocked ${item.achievedDate ?? ''}`.trim()
                    : `${item.rewardLabel} — Reach a ${item.targetDays}-day streak`

                  return (
                    <div
                      key={item.key}
                      title={tooltip}
                      className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl border-2 text-center transition-all ${
                        item.achieved
                          ? 'border-[#121212] shadow-[1.5px_1.5px_0px_#121212] text-[#121212]'
                          : 'border-[#121212]/20 bg-[#F8F5EC] text-[#8F8F99]'
                      }`}
                      style={item.achieved ? { backgroundColor: colors.badgeBg } : undefined}
                    >
                      {item.achieved ? (
                        <Check className="w-3 h-3 stroke-[3]" />
                      ) : (
                        <Lock className="w-2.5 h-2.5" />
                      )}
                      <span className="text-[10px] font-black leading-tight mt-0.5">
                        {item.targetDays}d
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onViewMilestones}
        className="w-full mt-4 py-2 px-4 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1.5"
      >
        <span>Explore All Milestones</span>
        <ChevronRightIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
