import React from 'react'
import { AlertCircle, SparkleIcon } from './Icons'

export type ToastVariant = 'default' | 'error'

export interface ToastProps {
  message: string
  variant?: ToastVariant
  isExiting?: boolean
}

/**
 * Playful Neo-Brutalist toast notification with one-shot entrance and exit animations.
 */
export const Toast: React.FC<ToastProps> = ({
  message,
  variant = 'default',
  isExiting = false
}) => {
  const isError = variant === 'error'

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 max-w-full">
      <div
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        className={`${isExiting ? 'toast-exit' : 'toast-enter'} px-4 py-2.5 text-[#121212] border-2 border-[#121212] rounded-2xl shadow-[4px_4px_0px_#121212] text-xs sm:text-sm font-black flex items-center gap-2.5 ${
          isError ? 'bg-[#FFC2B0]' : 'bg-[#B8EDD0]'
        }`}
      >
        <span
          className={`w-6 h-6 rounded-lg border-[1.5px] border-[#121212] flex items-center justify-center shrink-0 ${
            isError ? 'bg-white' : 'bg-[#FFD15C]'
          }`}
        >
          {isError ? (
            <AlertCircle className="w-3.5 h-3.5 text-[#121212]" />
          ) : (
            <SparkleIcon className="w-3.5 h-3.5 text-[#121212]" />
          )}
        </span>
        <span>{message}</span>
      </div>
    </div>
  )
}
