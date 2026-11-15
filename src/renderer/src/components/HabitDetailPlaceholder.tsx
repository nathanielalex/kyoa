import React from 'react'
import { Habit } from '../types/habit'
import { ArrowLeftIcon, FlameIcon, CheckIcon, HabitIcon, Flower2 } from './Icons'

interface HabitDetailPlaceholderProps {
  habit: Habit
  onBack: () => void
}

export const HabitDetailPlaceholder: React.FC<HabitDetailPlaceholderProps> = ({ habit, onBack }) => {
  return (
    <div className="w-full max-w-3xl mx-auto py-4 animate-in fade-in duration-200">
      {/* Top Bar with Back Button matching reference */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Habits</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-bold text-[#5C5C66]">
          <span className="w-2 h-2 rounded-full bg-[#65C18C] border border-[#121212]" />
          <span>Habit #{habit.id.slice(-4)}</span>
        </div>
      </div>

      {/* Hero Header */}
      <div className="text-center my-6">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#5C5C66]">
          Habit Detail View
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-display text-[#121212] mt-1">
          {habit.title}
        </h1>
      </div>

      {/* Main Detail Card */}
      <div className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-8 shadow-[5px_5px_0px_#121212] mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[#121212]/10">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[2px_2px_0px_#121212]">
              <HabitIcon iconName={habit.iconName} className="w-7 h-7 text-[#121212]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#C7B8F5] border border-[#121212]">
                  {habit.category}
                </span>
                <span className="text-xs text-[#5C5C66] font-medium">{habit.schedule}</span>
              </div>
              <p className="text-sm font-semibold text-[#121212] mt-1">
                {habit.description || 'Consistency is the playground of greatness.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3.5 py-2 rounded-xl bg-[#F36B4F] text-white border-2 border-[#121212] font-black text-sm flex items-center gap-1.5 shadow-[2px_2px_0px_#121212]">
              <FlameIcon className="w-4 h-4 text-white" />
              <span>{habit.streak} Days Streak</span>
            </div>
          </div>
        </div>

        {/* Highlight Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="text-[11px] font-bold text-[#5C5C66] uppercase">Current Streak</span>
            <div className="text-2xl font-black font-display text-[#121212] mt-1">
              {habit.streak} Days
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="text-[11px] font-bold text-[#5C5C66] uppercase">All-Time Best</span>
            <div className="text-2xl font-black font-display text-[#121212] mt-1">
              {habit.bestStreak} Days
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212]">
            <span className="text-[11px] font-bold text-[#5C5C66] uppercase">Today's Status</span>
            <div className="text-base font-black text-[#121212] mt-2 flex items-center gap-1.5">
              {habit.completedToday ? (
                <>
                  <span className="w-4 h-4 rounded-full bg-[#65C18C] border border-black flex items-center justify-center text-white">
                    <CheckIcon className="w-2.5 h-2.5" />
                  </span>
                  <span>Completed</span>
                </>
              ) : (
                <>
                  <span className="w-4 h-4 rounded-full bg-[#FFD15C] border border-black" />
                  <span>Pending</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mascot Sticker Section */}
      <div className="p-6 rounded-3xl bg-[#F2EDE0] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0">
            <Flower2 className="w-6 h-6 text-[#121212]" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#121212]">
              Habit Detail Page Placeholder
            </h4>
            <p className="text-xs text-[#5C5C66] mt-0.5">
              Full calendar heatmaps, log entries, and habit analytics will be connected here.
            </p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer whitespace-nowrap"
        >
          Return to Home
        </button>
      </div>
    </div>
  )
}
