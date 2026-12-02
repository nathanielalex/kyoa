import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HEATMAP_THEMES, HEATMAP_THEME_LIST } from '@shared/settings'
import {
  AppSettingKey,
  AppSettings,
  AuthUser,
  DefaultHeatmapView,
  FilterTab,
  QuickCheckInLevel,
  WeekStartDay
} from '../types/habit'
import { INTENSITY_LEVELS } from '../components/IntensityPicker'
import {
  AlertCircle,
  ArrowLeftIcon,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  User
} from '../components/Icons'

export interface SettingsPageProps {
  user: AuthUser
  settings: AppSettings
  isLoading: boolean
  loadError: string | null
  onRetryLoad: () => void
  onUpdateSetting: <K extends AppSettingKey>(key: K, value: AppSettings[K]) => Promise<boolean>
  onResetSettings: () => Promise<boolean>
  onUserUpdated: (user: AuthUser) => void
  onLogout: () => void
}

const HOME_CATEGORIES: readonly FilterTab[] = [
  'All',
  'Fitness',
  'Coding',
  'Mindfulness',
  'Productivity'
]

const SAMPLE_WEEK_DAYS_DONE = [true, true, false, true, true, false, true]

function formatIpcError(error: unknown, fallback: string): string {
  if (!(error instanceof Error) || !error.message) {
    return fallback
  }
  const stripped = error.message.replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '')
  return stripped.trim() || fallback
}

function formatMemberSince(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) {
    return 'Active member'
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

interface NeoSwitchProps {
  id: string
  checked: boolean
  onToggle: () => void
  label: string
  description: string
}

const NeoSwitch: React.FC<NeoSwitchProps> = ({ id, checked, onToggle, label, description }) => (
  <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-bold text-[#121212] cursor-pointer">
        {label}
      </label>
      <p className="text-xs font-medium text-[#5C5C66] mt-0.5">{description}</p>
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`relative w-14 h-8 rounded-full border-2 border-[#121212] shrink-0 transition-colors cursor-pointer shadow-[2px_2px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121212] ${
        checked ? 'bg-[#65C18C]' : 'bg-[#EFE8DC]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white border-2 border-[#121212] transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
)

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  settings,
  isLoading,
  loadError,
  onRetryLoad,
  onUpdateSetting,
  onResetSettings,
  onUserUpdated,
  onLogout
}) => {
  const navigate = useNavigate()

  // Auto-save indicator state
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [saveStatusMessage, setSaveStatusMessage] = useState<string>('')
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Profile Display Name state
  const [displayNameInput, setDisplayNameInput] = useState(user.displayName)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSavingPassword, setIsSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)

  // Reset confirmation state
  const [isConfirmingReset, setIsConfirmingReset] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  useEffect(() => {
    setDisplayNameInput(user.displayName)
  }, [user.displayName])

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current)
      }
    }
  }, [])

  const handlePreferenceChange = async <K extends AppSettingKey>(
    key: K,
    value: AppSettings[K]
  ): Promise<void> => {
    if (settings[key] === value) {
      return
    }
    if (savedTimerRef.current) {
      clearTimeout(savedTimerRef.current)
    }
    setSaveState('saving')
    setSaveStatusMessage('Saving...')

    const ok = await onUpdateSetting(key, value)
    if (ok) {
      setSaveState('saved')
      setSaveStatusMessage('Saved')
      savedTimerRef.current = setTimeout(() => {
        setSaveState('idle')
        setSaveStatusMessage('')
      }, 2000)
    } else {
      setSaveState('error')
      setSaveStatusMessage('Could not save change')
    }
  }

  const handleProfileSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setProfileError(null)
    setProfileSuccess(null)

    const trimmed = displayNameInput.trim()
    if (!trimmed) {
      setProfileError('Display name cannot be empty.')
      return
    }
    if (trimmed.length > 40) {
      setProfileError('Display name must be 40 characters or fewer.')
      return
    }
    if (trimmed === user.displayName) {
      return
    }

    setIsSavingProfile(true)
    try {
      const updatedUser = await window.api.auth.updateProfile({ displayName: trimmed })
      onUserUpdated(updatedUser)
      setProfileSuccess('Display name updated.')
    } catch (error) {
      setProfileError(formatIpcError(error, 'Could not update display name.'))
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setPasswordError(null)
    setPasswordSuccess(null)

    if (!currentPassword) {
      setPasswordError('Please enter your current password.')
      return
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }
    if (newPassword === currentPassword) {
      setPasswordError('New password must be different from your current password.')
      return
    }

    setIsSavingPassword(true)
    try {
      await window.api.auth.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSuccess('Password updated successfully.')
    } catch (error) {
      setPasswordError(formatIpcError(error, 'Could not update password.'))
    } finally {
      setIsSavingPassword(false)
    }
  }

  const handleConfirmReset = async (): Promise<void> => {
    setIsResetting(true)
    const ok = await onResetSettings()
    setIsResetting(false)
    if (ok) {
      setIsConfirmingReset(false)
      setSaveState('saved')
      setSaveStatusMessage('Defaults restored')
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current)
      }
      savedTimerRef.current = setTimeout(() => {
        setSaveState('idle')
        setSaveStatusMessage('')
      }, 2000)
    }
  }

  const activeTheme = HEATMAP_THEMES[settings.heatmapTheme]
  const previewDayLabels =
    settings.weekStartDay === 'sunday'
      ? ['S', 'M', 'T', 'W', 'T', 'F', 'S']
      : ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  const trimmedDisplayName = displayNameInput.trim()
  const isProfileDirty = trimmedDisplayName.length > 0 && trimmedDisplayName !== user.displayName

  if (isLoading) {
    return (
      <main className="w-full max-w-4xl mx-auto py-4 space-y-6" aria-busy="true">
        <div className="flex items-center justify-between">
          <div className="h-9 w-36 rounded-xl bg-white border-2 border-[#121212]/20 animate-pulse" />
        </div>
        <div className="space-y-2 py-2 flex flex-col items-center">
          <div className="h-6 w-40 rounded-full bg-[#F2EDE0] animate-pulse" />
          <div className="h-10 w-48 rounded-xl bg-[#121212]/10 animate-pulse" />
        </div>
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="bg-white border-2 border-[#121212] rounded-3xl p-6 shadow-[4px_4px_0px_#121212] space-y-4 animate-pulse"
          >
            <div className="h-6 w-48 rounded-lg bg-[#121212]/10" />
            <div className="h-16 w-full rounded-2xl bg-[#F8F5EC]" />
            <div className="h-16 w-full rounded-2xl bg-[#F8F5EC]" />
          </div>
        ))}
      </main>
    )
  }

  return (
    <main className="w-full max-w-4xl mx-auto py-4 animate-in fade-in duration-150">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-white text-[#121212] text-xs font-bold shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Habits</span>
        </button>

        <div aria-live="polite" className="min-h-[30px] flex items-center">
          {saveState !== 'idle' && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-[#121212] text-xs font-extrabold shadow-[2px_2px_0px_#121212] ${
                saveState === 'error'
                  ? 'bg-[#F36B4F] text-white'
                  : saveState === 'saved'
                    ? 'bg-[#65C18C] text-[#121212]'
                    : 'bg-[#FFD15C] text-[#121212]'
              }`}
            >
              {saveState === 'saved' && <CheckCircle2 className="w-3.5 h-3.5" />}
              {saveState === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
              <span>{saveStatusMessage}</span>
            </span>
          )}
        </div>
      </div>

      {/* Hero Header */}
      <div className="text-center mb-8">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#5C5C66] bg-[#F2EDE0] px-3 py-1 rounded-full border border-[#121212]/30 inline-block shadow-[1px_1px_0px_#121212]">
          Workspace Preferences
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-display text-[#121212] mt-2">
          Settings
        </h1>
        <p className="text-sm text-[#5C5C66] font-medium mt-1">
          Tailor your tracking week, heatmap look, and local account details.
        </p>
      </div>

      {/* Load Error Alert */}
      {loadError && (
        <div
          role="alert"
          className="mb-6 bg-white border-2 border-[#121212] rounded-2xl p-4 shadow-[4px_4px_0px_#121212] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#121212]">
            <div className="w-8 h-8 rounded-xl bg-[#F36B4F] border-2 border-[#121212] flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4 text-[#121212]" />
            </div>
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={onRetryLoad}
            className="px-3.5 py-1.5 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] text-xs font-black shadow-[2px_2px_0px_#121212] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer self-start sm:self-auto"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-6">
        {/* Card 1: Habit & Tracking */}
        <section className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[5px_5px_0px_#121212]">
          <div className="flex items-center gap-3 pb-4 border-b-2 border-[#121212]/10">
            <div className="w-10 h-10 rounded-xl border-2 border-[#121212] bg-[#8DB5F5] flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0">
              <SlidersHorizontal className="w-5 h-5 text-[#121212]" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black font-display text-[#121212]">
                Habit &amp; Tracking
              </h2>
              <p className="text-xs font-semibold text-[#5C5C66]">
                Changes save automatically and apply across your routines.
              </p>
            </div>
          </div>

          <div className="divide-y-2 divide-[#121212]/10 mt-2">
            {/* Week Start Day */}
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#121212]">Week starts on</h3>
                <p className="text-xs font-medium text-[#5C5C66] mt-0.5">
                  Sets the first day on 7-day habit strips and heatmap columns.
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Week starts on"
                className="inline-flex bg-[#F8F5EC] p-1 rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] self-start sm:self-auto"
              >
                {(
                  [
                    { value: 'monday', label: 'Monday' },
                    { value: 'sunday', label: 'Sunday' }
                  ] as Array<{ value: WeekStartDay; label: string }>
                ).map((option) => {
                  const active = settings.weekStartDay === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => void handlePreferenceChange('weekStartDay', option.value)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#121212] text-white'
                          : 'text-[#5C5C66] hover:text-[#121212]'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Default Heatmap Range */}
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#121212]">Default heatmap range</h3>
                <p className="text-xs font-medium text-[#5C5C66] mt-0.5">
                  Initial view shown when opening a habit&apos;s activity page.
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Default heatmap range"
                className="inline-flex bg-[#F8F5EC] p-1 rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] self-start sm:self-auto"
              >
                {(
                  [
                    { value: 'currentYear', label: 'Current Year' },
                    { value: 'last12Months', label: 'Last 12 Months' }
                  ] as Array<{ value: DefaultHeatmapView; label: string }>
                ).map((option) => {
                  const active = settings.defaultHeatmapView === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() =>
                        void handlePreferenceChange('defaultHeatmapView', option.value)
                      }
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#121212] text-white'
                          : 'text-[#5C5C66] hover:text-[#121212]'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Quick Check-in Intensity */}
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#121212]">Quick check-in intensity</h3>
                <p className="text-xs font-medium text-[#5C5C66] mt-0.5">
                  Intensity logged when clicking &ldquo;Mark Done&rdquo; on a habit card.
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Quick check-in intensity"
                className="inline-flex flex-wrap items-center gap-1 bg-[#F8F5EC] p-1 rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] self-start sm:self-auto"
              >
                {INTENSITY_LEVELS.filter((item) => item.level > 0).map((item) => {
                  const level = item.level as QuickCheckInLevel
                  const active = settings.quickCheckInLevel === level
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => void handlePreferenceChange('quickCheckInLevel', level)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#121212] text-white'
                          : 'text-[#5C5C66] hover:bg-white hover:text-[#121212]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: activeTheme.scale[level] }}
                        className={`w-3 h-3 rounded-[3px] ${
                          active ? 'border border-white/80' : 'border border-[#121212]/40'
                        }`}
                      />
                      <span>{item.shortLabel}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Default Home Category */}
            <div className="pt-4 flex flex-col gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#121212]">Default home filter</h3>
                <p className="text-xs font-medium text-[#5C5C66] mt-0.5">
                  Category tab selected automatically when you open Habits Overview.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {HOME_CATEGORIES.map((category) => {
                  const active = settings.defaultHomeCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => void handlePreferenceChange('defaultHomeCategory', category)}
                      className={`px-3.5 py-1.5 rounded-xl border-2 border-[#121212] text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#121212] text-white shadow-[2px_2px_0px_#8DB5F5]'
                          : 'bg-white text-[#5C5C66] hover:text-[#121212] hover:bg-[#F2EDE0] shadow-[1.5px_1.5px_0px_#121212]'
                      }`}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Card 2: Appearance & Feedback */}
        <section className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[5px_5px_0px_#121212]">
          <div className="flex items-center gap-3 pb-4 border-b-2 border-[#121212]/10">
            <div className="w-10 h-10 rounded-xl border-2 border-[#121212] bg-[#C7B8F5] flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0">
              <Palette className="w-5 h-5 text-[#121212]" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black font-display text-[#121212]">
                Appearance &amp; Feedback
              </h2>
              <p className="text-xs font-semibold text-[#5C5C66]">
                Customize your contribution grid palette and card micro-details.
              </p>
            </div>
          </div>

          <div className="space-y-5 mt-5">
            {/* Heatmap Color Theme Picker */}
            <div>
              <h3 className="text-sm font-bold text-[#121212]">Heatmap color theme</h3>
              <p className="text-xs font-medium text-[#5C5C66] mt-0.5 mb-3">
                Colors the activity heatmap, intensity swatches, and weekly progress dots.
              </p>

              <div
                role="radiogroup"
                aria-label="Heatmap color theme"
                className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
              >
                {HEATMAP_THEME_LIST.map((theme) => {
                  const active = settings.heatmapTheme === theme.id
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => void handlePreferenceChange('heatmapTheme', theme.id)}
                      className={`p-3 rounded-2xl border-2 border-[#121212] text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#F8F5EC] shadow-[3px_3px_0px_#121212] -translate-y-0.5 ring-2 ring-[#121212] ring-offset-1'
                          : 'bg-white hover:bg-[#F8F5EC]/60 shadow-[2px_2px_0px_#121212]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="text-xs font-black text-[#121212] truncate">
                          {theme.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-1">
                        {theme.scale.map((hex, idx) => (
                          <span
                            key={idx}
                            aria-hidden="true"
                            style={{ backgroundColor: hex }}
                            className="h-3.5 rounded-[3px] border border-[#121212]/30"
                          />
                        ))}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Live Preview Well */}
            <div className="p-4 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C5C66]">
                  Live Preview • {activeTheme.label}
                </span>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs font-bold text-[#5C5C66]">Less</span>
                  <div className="flex items-center gap-1">
                    {activeTheme.scale.map((hex, idx) => (
                      <span
                        key={idx}
                        style={{ backgroundColor: hex }}
                        className="w-4 h-4 rounded-[4px] border border-[#121212]/35"
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-[#5C5C66]">More</span>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C5C66]">
                  7-Day Card Strip ({settings.weekStartDay === 'sunday' ? 'Sun–Sat' : 'Mon–Sun'})
                </span>
                {settings.showWeeklyDots ? (
                  <div className="inline-flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-[#121212]/30">
                    {previewDayLabels.map((dayLabel, idx) => {
                      const done = SAMPLE_WEEK_DAYS_DONE[idx]
                      return (
                        <div
                          key={idx}
                          style={done ? { backgroundColor: activeTheme.accent } : undefined}
                          className={`w-4 h-4 rounded-sm flex items-center justify-center text-[9px] font-bold border ${
                            done
                              ? 'border-[#121212] text-[#121212]'
                              : 'bg-[#EFE8DC] border-[#121212]/20 text-[#8F8F99]'
                          }`}
                        >
                          {dayLabel}
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <span className="text-xs font-bold text-[#8F8F99] italic">
                    Hidden on habit cards
                  </span>
                )}
              </div>
            </div>

            {/* Switches */}
            <div className="divide-y-2 divide-[#121212]/10 pt-1">
              <NeoSwitch
                id="setting-show-weekly-dots"
                checked={settings.showWeeklyDots}
                onToggle={() =>
                  void handlePreferenceChange('showWeeklyDots', !settings.showWeeklyDots)
                }
                label="Show 7-day dots on habit cards"
                description="Display the current week's daily completion strip on each card on Home."
              />
              <NeoSwitch
                id="setting-show-toasts"
                checked={settings.showCompletionToasts}
                onToggle={() =>
                  void handlePreferenceChange(
                    'showCompletionToasts',
                    !settings.showCompletionToasts
                  )
                }
                label="Completion celebration toasts"
                description="Show a congratulatory pop-up banner whenever you complete a habit for today."
              />
            </div>
          </div>
        </section>

        {/* Card 3: Profile & Account */}
        <section className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[5px_5px_0px_#121212]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-[#121212]/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl border-2 border-[#121212] bg-[#FFD15C] flex items-center justify-center shadow-[2px_2px_0px_#121212] shrink-0">
                <User className="w-5 h-5 text-[#121212]" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black font-display text-[#121212]">
                  Profile &amp; Account
                </h2>
                <p className="text-xs font-semibold text-[#5C5C66]">
                  @{user.username} • Member since {formatMemberSince(user.createdAt)}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#65C18C]/35 border border-[#121212] text-xs font-extrabold text-[#121212] self-start sm:self-auto">
              <Database className="w-3.5 h-3.5" />
              <span>Personal DB Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
            {/* Display Name Form */}
            <form
              onSubmit={(e) => void handleProfileSubmit(e)}
              className="p-4 sm:p-5 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-black text-[#121212]">Display Name</h3>
                  <p className="text-xs font-medium text-[#5C5C66] mt-0.5">
                    Shown in your top greeting and account badge.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="settings-display-name"
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#121212] mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="settings-display-name"
                    type="text"
                    maxLength={40}
                    value={displayNameInput}
                    onChange={(e) => {
                      setDisplayNameInput(e.target.value)
                      setProfileError(null)
                      setProfileSuccess(null)
                    }}
                    placeholder="Your display name"
                    className="w-full px-3.5 py-2.5 bg-white border-2 border-[#121212] rounded-xl text-sm font-semibold text-[#121212] placeholder-[#8F8F99] shadow-[2px_2px_0px_#121212] focus:shadow-[3px_3px_0px_#121212] outline-none transition-all"
                  />
                </div>

                {profileError && (
                  <div
                    role="alert"
                    className="px-3 py-2 rounded-xl bg-[#F36B4F]/15 border-2 border-[#121212] text-xs font-bold text-[#121212]"
                  >
                    {profileError}
                  </div>
                )}

                {profileSuccess && (
                  <div className="px-3 py-2 rounded-xl bg-[#65C18C]/35 border-2 border-[#121212] text-xs font-bold text-[#121212] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{profileSuccess}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!isProfileDirty || isSavingProfile}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFD15C] text-[#121212] font-black text-xs border-2 border-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#FFE082] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSavingProfile ? 'Saving Display Name...' : 'Save Display Name'}
              </button>
            </form>

            {/* Change Password Form */}
            <form
              onSubmit={(e) => void handlePasswordSubmit(e)}
              className="p-4 sm:p-5 rounded-2xl bg-[#F8F5EC] border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#121212]" />
                  <h3 className="text-sm font-black text-[#121212]">Change Password</h3>
                </div>

                {/* Current Password */}
                <div>
                  <label
                    htmlFor="settings-current-password"
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#121212] mb-1"
                  >
                    Current Password
                  </label>
                  <div className="flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[2px_2px_0px_#121212] overflow-hidden">
                    <div className="w-9 self-stretch flex items-center justify-center bg-[#F2EDE0] border-r-2 border-[#121212] shrink-0">
                      <Lock className="w-3.5 h-3.5 text-[#121212]" />
                    </div>
                    <input
                      id="settings-current-password"
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => {
                        setCurrentPassword(e.target.value)
                        setPasswordError(null)
                        setPasswordSuccess(null)
                      }}
                      placeholder="Enter current password"
                      className="w-full px-3 py-2 text-sm font-semibold text-[#121212] placeholder-[#8F8F99] bg-transparent outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      aria-label={
                        showCurrentPassword ? 'Hide current password' : 'Show current password'
                      }
                      className="px-2.5 text-[#5C5C66] hover:text-[#121212] cursor-pointer"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label
                    htmlFor="settings-new-password"
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#121212] mb-1"
                  >
                    New Password
                  </label>
                  <div className="flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[2px_2px_0px_#121212] overflow-hidden">
                    <div className="w-9 self-stretch flex items-center justify-center bg-[#F2EDE0] border-r-2 border-[#121212] shrink-0">
                      <Lock className="w-3.5 h-3.5 text-[#121212]" />
                    </div>
                    <input
                      id="settings-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value)
                        setPasswordError(null)
                        setPasswordSuccess(null)
                      }}
                      placeholder="At least 6 characters"
                      className="w-full px-3 py-2 text-sm font-semibold text-[#121212] placeholder-[#8F8F99] bg-transparent outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                      className="px-2.5 text-[#5C5C66] hover:text-[#121212] cursor-pointer"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div>
                  <label
                    htmlFor="settings-confirm-password"
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#121212] mb-1"
                  >
                    Confirm New Password
                  </label>
                  <div className="flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[2px_2px_0px_#121212] overflow-hidden">
                    <div className="w-9 self-stretch flex items-center justify-center bg-[#F2EDE0] border-r-2 border-[#121212] shrink-0">
                      <Lock className="w-3.5 h-3.5 text-[#121212]" />
                    </div>
                    <input
                      id="settings-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value)
                        setPasswordError(null)
                        setPasswordSuccess(null)
                      }}
                      placeholder="Re-enter new password"
                      className="w-full px-3 py-2 text-sm font-semibold text-[#121212] placeholder-[#8F8F99] bg-transparent outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                      className="px-2.5 text-[#5C5C66] hover:text-[#121212] cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <div
                    role="alert"
                    className="px-3 py-2 rounded-xl bg-[#F36B4F]/15 border-2 border-[#121212] text-xs font-bold text-[#121212]"
                  >
                    {passwordError}
                  </div>
                )}

                {passwordSuccess && (
                  <div className="px-3 py-2 rounded-xl bg-[#65C18C]/35 border-2 border-[#121212] text-xs font-bold text-[#121212] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSavingPassword}
                className="w-full px-4 py-2.5 rounded-xl bg-[#121212] text-white font-black text-xs border-2 border-[#121212] shadow-[2px_2px_0px_#8DB5F5] hover:bg-[#2a2a2e] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSavingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        </section>

        {/* Footer Actions: Reset Preferences & Log Out */}
        <section className="bg-white border-2 border-[#121212] rounded-3xl p-5 sm:p-6 shadow-[4px_4px_0px_#121212] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-black text-[#121212]">Session &amp; Defaults</h3>
            <p className="text-xs font-medium text-[#5C5C66] mt-0.5">
              Resetting preferences restores defaults without deleting your habits or completions.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2.5 shrink-0">
            {!isConfirmingReset ? (
              <button
                type="button"
                onClick={() => setIsConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#121212] bg-[#F8F5EC] text-[#121212] font-extrabold text-xs shadow-[2px_2px_0px_#121212] hover:bg-[#F2EDE0] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Preferences</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => void handleConfirmReset()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#121212] bg-[#FFD15C] text-[#121212] font-black text-xs shadow-[2px_2px_0px_#121212] hover:bg-[#FFE082] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isResetting ? 'Resetting...' : 'Confirm Reset?'}</span>
                </button>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setIsConfirmingReset(false)}
                  className="px-3 py-2 rounded-xl border-2 border-[#121212] bg-white text-[#5C5C66] font-bold text-xs shadow-[2px_2px_0px_#121212] hover:text-[#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#121212] bg-[#F36B4F] text-white font-extrabold text-xs shadow-[2px_2px_0px_#121212] hover:bg-[#E55B3E] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out / Switch User</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
