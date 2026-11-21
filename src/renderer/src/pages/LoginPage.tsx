import React, { useState } from 'react'
import { AuthResult } from '../types/habit'
import {
  AlertCircle,
  Database,
  Eye,
  EyeOff,
  FlameIcon,
  Lock,
  LogIn,
  ShieldCheck,
  Smile,
  SparkleIcon,
  User,
  UserPlus
} from '../components/Icons'

export interface LoginPageProps {
  hasUsers: boolean
  hasLegacyData: boolean
  onAuthSuccess: (result: AuthResult) => void
}

type AuthMode = 'login' | 'register'

function formatIpcError(error: unknown, fallback: string): string {
  if (!(error instanceof Error) || !error.message) {
    return fallback
  }
  const stripped = error.message.replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '')
  return stripped.trim() || fallback
}

export const LoginPage: React.FC<LoginPageProps> = ({
  hasUsers,
  hasLegacyData,
  onAuthSuccess
}) => {
  const [mode, setMode] = useState<AuthMode>(hasUsers ? 'login' : 'register')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleModeSwitch = (nextMode: AuthMode): void => {
    setMode(nextMode)
    setErrorMessage(null)
    setPassword('')
    setConfirmPassword('')
  }

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setErrorMessage(null)

    const trimmedUsername = username.trim()
    if (!trimmedUsername) {
      setErrorMessage('Please enter a username.')
      return
    }

    if (!password) {
      setErrorMessage('Please enter a password.')
      return
    }

    if (mode === 'register') {
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters long.')
        return
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.')
        return
      }
    }

    setIsSubmitting(true)
    try {
      const result =
        mode === 'register'
          ? await window.api.auth.register({
              username: trimmedUsername,
              displayName: displayName.trim() || undefined,
              password
            })
          : await window.api.auth.login({
              username: trimmedUsername,
              password
            })

      onAuthSuccess(result)
    } catch (error) {
      setErrorMessage(
        formatIpcError(
          error,
          mode === 'register' ? 'Could not create account.' : 'Could not sign in.'
        )
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5EC] text-[#121212] px-4 py-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFD15C] border-2 border-[#121212] shadow-[2px_2px_0px_#121212] text-xs font-extrabold uppercase tracking-wider mb-3">
            <FlameIcon className="w-3.5 h-3.5 text-[#F36B4F]" />
            <span>Kyoa Habit Tracker</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-[#121212] flex items-center justify-center gap-2">
            <span>{mode === 'login' ? 'Welcome Back' : 'Create Profile'}</span>
            <Smile className="w-7 h-7 text-[#121212]" />
          </h1>
          <p className="text-sm font-medium text-[#5C5C66] mt-1.5">
            {mode === 'login'
              ? 'Sign in to open your personal habit database.'
              : 'Every account gets its own private SQLite habit database.'}
          </p>
        </div>

        {/* Main Auth Card */}
        <div className="bg-white border-2 border-[#121212] rounded-3xl p-6 sm:p-7 shadow-[5px_5px_0px_#121212]">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#F8F5EC] p-1.5 rounded-2xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] mb-5">
            <button
              type="button"
              onClick={() => handleModeSwitch('login')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#5C5C66] hover:text-[#121212]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('register')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#5C5C66] hover:text-[#121212]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </button>
          </div>

          {/* Legacy Migration Banner */}
          {!hasUsers && hasLegacyData && mode === 'register' && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#FFD15C]/45 border-2 border-[#121212] shadow-[2px_2px_0px_#121212] flex items-start gap-2.5">
              <SparkleIcon className="w-4 h-4 text-[#121212] shrink-0 mt-0.5" />
              <p className="text-xs font-bold text-[#121212] leading-relaxed">
                Existing local habits detected! Creating this first account will automatically
                migrate your saved habits and streaks into your personal database.
              </p>
            </div>
          )}

          {/* Error Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-[#F36B4F]/15 border-2 border-[#121212] flex items-start gap-2 text-xs font-bold text-[#121212]"
            >
              <AlertCircle className="w-4 h-4 text-[#F36B4F] shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {/* Username Field */}
            <div>
              <label
                htmlFor="auth-username"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#5C5C66] mb-1.5"
              >
                Username
              </label>
              <div className="flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] focus-within:shadow-[4px_4px_0px_#121212] transition-all overflow-hidden">
                <div className="w-11 h-11 flex items-center justify-center bg-[#C7B8F5] border-r-2 border-[#121212] text-[#121212] shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="auth-username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. alex_dev"
                  disabled={isSubmitting}
                  className="w-full px-3 py-2.5 text-sm bg-transparent text-[#121212] placeholder-[#8F8F99] font-semibold outline-none"
                />
              </div>
            </div>

            {/* Display Name (Register only) */}
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-display-name"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#5C5C66] mb-1.5"
                >
                  Display Name <span className="text-[#8F8F99] normal-case">(optional)</span>
                </label>
                <div className="flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] focus-within:shadow-[4px_4px_0px_#121212] transition-all overflow-hidden">
                  <div className="w-11 h-11 flex items-center justify-center bg-[#8DB5F5] border-r-2 border-[#121212] text-[#121212] shrink-0">
                    <Smile className="w-4 h-4" />
                  </div>
                  <input
                    id="auth-display-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How Kyoa greets you (e.g. Alex)"
                    disabled={isSubmitting}
                    className="w-full px-3 py-2.5 text-sm bg-transparent text-[#121212] placeholder-[#8F8F99] font-semibold outline-none"
                  />
                </div>
              </div>
            )}

            {/* Password Field */}
            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#5C5C66] mb-1.5"
              >
                Password
              </label>
              <div className="flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] focus-within:shadow-[4px_4px_0px_#121212] transition-all overflow-hidden">
                <div className="w-11 h-11 flex items-center justify-center bg-[#FDBA9B] border-r-2 border-[#121212] text-[#121212] shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                  disabled={isSubmitting}
                  className="w-full px-3 py-2.5 text-sm bg-transparent text-[#121212] placeholder-[#8F8F99] font-semibold outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="px-3 h-11 text-[#5C5C66] hover:text-[#121212] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Register only) */}
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#5C5C66] mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="flex items-center bg-white border-2 border-[#121212] rounded-xl shadow-[3px_3px_0px_#121212] focus-within:shadow-[4px_4px_0px_#121212] transition-all overflow-hidden">
                  <div className="w-11 h-11 flex items-center justify-center bg-[#65C18C] border-r-2 border-[#121212] text-[#121212] shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    disabled={isSubmitting}
                    className="w-full px-3 py-2.5 text-sm bg-transparent text-[#121212] placeholder-[#8F8F99] font-semibold outline-none"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 px-4 bg-[#FFD15C] hover:bg-[#FFE082] disabled:opacity-60 text-[#121212] font-black text-sm rounded-xl border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#121212] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#121212] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {mode === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{isSubmitting ? 'Signing In...' : 'Sign In to Kyoa'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{isSubmitting ? 'Creating Account...' : 'Create Account & Start'}</span>
                </>
              )}
            </button>
          </form>

          {/* Local Isolation Footer Pill */}
          <div className="mt-5 pt-4 border-t-2 border-[#121212]/10 flex items-center justify-center gap-2 text-xs font-bold text-[#5C5C66]">
            <Database className="w-3.5 h-3.5 text-[#65C18C]" />
            <span>100% local • Isolated SQLite database per user</span>
          </div>
        </div>
      </div>
    </div>
  )
}
