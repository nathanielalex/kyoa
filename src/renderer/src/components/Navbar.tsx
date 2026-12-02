import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthUser } from '../types/habit'
import { PlusIcon, Smile, User, LogOut, Database, Settings } from './Icons'

interface NavbarProps {
  user: AuthUser
  onOpenAddModal: () => void
  onLogout: () => void
}

export const Navbar: React.FC<NavbarProps> = ({ user, onOpenAddModal, onLogout }) => {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
  const desktopMenuRef = useRef<HTMLDivElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const isSettingsActive = location.pathname === '/settings'

  useEffect(() => {
    if (!isAccountMenuOpen) {
      return
    }

    const handleClickOutside = (event: MouseEvent): void => {
      const target = event.target as Node
      const insideDesktop = desktopMenuRef.current?.contains(target) ?? false
      const insideMobile = mobileMenuRef.current?.contains(target) ?? false
      if (!insideDesktop && !insideMobile) {
        setIsAccountMenuOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isAccountMenuOpen])

  const handleLogoutClick = (): void => {
    setIsAccountMenuOpen(false)
    onLogout()
  }

  const handleOpenSettings = (): void => {
    setIsAccountMenuOpen(false)
    navigate('/settings')
  }

  const renderAccountPopover = (): React.JSX.Element => (
    <div className="absolute right-0 mt-2 w-60 bg-white border-2 border-[#121212] rounded-2xl shadow-[4px_4px_0px_#121212] p-3.5 z-50">
      <div className="pb-3 border-b-2 border-[#121212]/10">
        <p className="text-sm font-black text-[#121212] truncate">{user.displayName}</p>
        <p className="text-xs font-semibold text-[#5C5C66] truncate">@{user.username}</p>
        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#65C18C]/35 border border-[#121212] text-[11px] font-extrabold text-[#121212]">
          <Database className="w-3 h-3" />
          <span>Personal DB Active</span>
        </div>
      </div>
      <button
        type="button"
        onClick={handleOpenSettings}
        className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#F8F5EC] text-[#121212] font-extrabold text-xs border-2 border-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#FFD15C] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
      >
        <Settings className="w-3.5 h-3.5" />
        <span>Settings</span>
      </button>
      <button
        type="button"
        onClick={handleLogoutClick}
        className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#F36B4F] text-white font-extrabold text-xs border-2 border-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#E55B3E] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Log Out / Switch User</span>
      </button>
    </div>
  )

  return (
    <header className="w-full flex items-center justify-between gap-4 pb-6 pt-2">
      {/* User Greeting */}
      <div className="flex items-center justify-between w-full md:w-auto">
        <Link to="/" className="group cursor-pointer block select-none" title="Go to Habits Overview">
          <span className="text-xs font-semibold tracking-wider text-[#5C5C66] uppercase group-hover:text-[#121212] transition-colors">
            Welcome Back
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#121212] font-display flex items-center gap-2">
            <span>{user.displayName}</span>
            <Smile className="w-6 h-6 text-[#121212] group-hover:rotate-12 transition-transform" />
          </h1>
        </Link>

        {/* Mobile quick actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFD15C] text-[#121212] font-bold text-xs rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add</span>
          </button>
          <Link
            to="/settings"
            title="Settings"
            aria-label="Open settings"
            className={`w-9 h-9 rounded-full border-2 border-[#121212] flex items-center justify-center shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all ${
              isSettingsActive ? 'bg-[#FFD15C]' : 'bg-white hover:bg-[#F8F5EC]'
            }`}
          >
            <Settings className="w-4 h-4 text-[#121212]" />
          </Link>
          <div className="relative" ref={mobileMenuRef}>
            <button
              type="button"
              onClick={() => setIsAccountMenuOpen((prev) => !prev)}
              title={`${user.displayName}'s Profile`}
              aria-label="Open account menu"
              className="w-9 h-9 rounded-full border-2 border-[#121212] bg-[#C7B8F5] flex items-center justify-center shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              <User className="w-4 h-4 text-[#121212]" />
            </button>
            {isAccountMenuOpen && renderAccountPopover()}
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="hidden md:flex items-center gap-3">
        {/* Desktop "+ Add Habit" Button */}
        <button
          type="button"
          onClick={onOpenAddModal}
          className="hidden md:flex items-center gap-2 px-4 py-2 bg-[#FFD15C] text-[#121212] font-bold text-sm rounded-xl border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] transition-all cursor-pointer whitespace-nowrap"
        >
          <PlusIcon className="w-4 h-4" />
          <span>New Habit</span>
        </button>

        {/* Desktop Settings Button */}
        <Link
          to="/settings"
          title="Settings"
          aria-label="Open settings"
          className={`hidden md:flex w-10 h-10 rounded-full border-2 border-[#121212] items-center justify-center shadow-[2px_2px_0px_#121212] hover:scale-105 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all ${
            isSettingsActive ? 'bg-[#FFD15C]' : 'bg-white hover:bg-[#F8F5EC]'
          }`}
        >
          <Settings className="w-5 h-5 text-[#121212]" />
        </Link>

        {/* Desktop Account Avatar & Menu */}
        <div className="hidden md:block relative" ref={desktopMenuRef}>
          <button
            type="button"
            onClick={() => setIsAccountMenuOpen((prev) => !prev)}
            title={`${user.displayName}'s Profile`}
            aria-label="Open account menu"
            className="w-10 h-10 rounded-full border-2 border-[#121212] bg-white flex items-center justify-center shadow-[2px_2px_0px_#121212] select-none cursor-pointer hover:scale-105 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          >
            <User className="w-5 h-5 text-[#121212]" />
          </button>
          {isAccountMenuOpen && renderAccountPopover()}
        </div>
      </div>
    </header>
  )
}
