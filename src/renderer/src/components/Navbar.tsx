import React from 'react'
import { Link } from 'react-router-dom'
import { PlusIcon, SearchIcon, BellIcon, Smile, User } from './Icons'

interface NavbarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  onOpenAddModal: () => void
}

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  onSearchChange,
  onOpenAddModal
}) => {
  return (
    <header className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 pt-2">
      {/* User Greeting */}
      <div className="flex items-center justify-between">
        <Link to="/" className="group cursor-pointer block select-none" title="Go to Habits Overview">
          <span className="text-xs font-semibold tracking-wider text-[#5C5C66] uppercase group-hover:text-[#121212] transition-colors">
            Welcome Back
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#121212] font-display flex items-center gap-2">
            David <Smile className="w-6 h-6 text-[#121212] group-hover:rotate-12 transition-transform" />
          </h1>
        </Link>

        {/* Mobile quick actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFD15C] text-[#121212] font-bold text-xs rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add</span>
          </button>
          <div className="w-9 h-9 rounded-full border-2 border-[#121212] bg-[#C7B8F5] flex items-center justify-center shadow-[2px_2px_0px_#121212]">
            <User className="w-4 h-4 text-[#121212]" />
          </div>
        </div>
      </div>

      {/* Middle & Right: Search Bar & Actions */}
      <div className="flex items-center gap-3 w-full md:w-auto flex-1 max-w-xl md:justify-end">
        {/* Search input matching reference with Lilac box on left */}
        <div className="flex-1 max-w-md relative flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] focus-within:shadow-[4px_4px_0px_#121212] transition-all overflow-hidden">
          <div className="w-10 self-stretch flex items-center justify-center bg-[#C7B8F5] border-r-2 border-[#121212] text-[#121212] shrink-0">
            <SearchIcon className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search habits (e.g. gym, leetcode, run)..."
            className="w-full px-3 py-2 text-sm bg-transparent text-[#121212] placeholder-[#8F8F99] font-medium outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="mr-2 text-xs font-bold px-1.5 py-0.5 bg-[#F2EDE0] border border-[#121212] rounded text-[#5C5C66] hover:text-[#121212]"
            >
              ESC
            </button>
          )}
        </div>

        {/* Desktop "+ Add Habit" Button */}
        <button
          onClick={onOpenAddModal}
          className="hidden md:flex items-center gap-2 px-4 py-2 bg-[#FFD15C] text-[#121212] font-bold text-sm rounded-xl border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] transition-all cursor-pointer whitespace-nowrap"
        >
          <PlusIcon className="w-4 h-4" />
          <span>New Habit</span>
        </button>

        {/* Notification Bell */}
        <button
          title="Notifications"
          className="hidden sm:flex relative w-10 h-10 rounded-full bg-white border-2 border-[#121212] shadow-[2px_2px_0px_#121212] items-center justify-center text-[#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
        >
          <BellIcon className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#F36B4F] border border-[#121212] rounded-full" />
        </button>

        {/* Avatar */}
        <div
          title="David's Profile"
          className="hidden md:flex w-10 h-10 rounded-full border-2 border-[#121212] bg-[#FDBA9B] items-center justify-center shadow-[2px_2px_0px_#121212] select-none cursor-pointer hover:scale-105 transition-transform"
        >
          <User className="w-5 h-5 text-[#121212]" />
        </div>
      </div>
    </header>
  )
}
