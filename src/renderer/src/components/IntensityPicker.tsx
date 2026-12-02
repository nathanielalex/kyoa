import React, { useRef } from 'react'
import { HEATMAP_THEMES } from '@shared/settings'
import { CompletionLevel, HeatmapTheme } from '../types/habit'

export interface IntensityLevelMeta {
  level: CompletionLevel
  shortLabel: string
  label: string
  color: string
  count: number
  defaultNote: string
}

export const INTENSITY_LEVELS: readonly IntensityLevelMeta[] = [
  {
    level: 0,
    shortLabel: 'Rest',
    label: 'No activity (Rest)',
    color: '#EFE8DC',
    count: 0,
    defaultNote: ''
  },
  {
    level: 1,
    shortLabel: 'Light',
    label: '1 session (Light)',
    color: '#C6E7D1',
    count: 1,
    defaultNote: 'Light session completed'
  },
  {
    level: 2,
    shortLabel: 'Regular',
    label: 'Target met (Regular)',
    color: '#8CD5A6',
    count: 1,
    defaultNote: 'Target routine completed'
  },
  {
    level: 3,
    shortLabel: 'Strong',
    label: 'Strong session (Active)',
    color: '#50B47A',
    count: 2,
    defaultNote: 'Strong session completed'
  },
  {
    level: 4,
    shortLabel: 'Peak',
    label: 'Milestone session (Peak)',
    color: '#2A7E4F',
    count: 2,
    defaultNote: 'Peak milestone session!'
  }
] as const

export interface IntensityPickerProps {
  value: CompletionLevel
  onChange: (level: CompletionLevel) => void
  disabled?: boolean
  heatmapTheme?: HeatmapTheme
}

export const IntensityPicker: React.FC<IntensityPickerProps> = ({
  value,
  onChange,
  disabled = false,
  heatmapTheme = 'mint'
}) => {
  const themeScale = HEATMAP_THEMES[heatmapTheme].scale
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number): void => {
    if (disabled) return

    let nextIdx: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % INTENSITY_LEVELS.length
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + INTENSITY_LEVELS.length) % INTENSITY_LEVELS.length
    } else if (e.key === 'Home') {
      nextIdx = 0
    } else if (e.key === 'End') {
      nextIdx = INTENSITY_LEVELS.length - 1
    }

    if (nextIdx !== null) {
      e.preventDefault()
      const nextItem = INTENSITY_LEVELS[nextIdx]
      buttonRefs.current[nextIdx]?.focus()
      if (nextItem.level !== value) {
        onChange(nextItem.level)
      }
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Session intensity"
      aria-disabled={disabled}
      className={`inline-flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border-2 border-[#121212] shadow-[2px_2px_0px_#121212] transition-opacity ${
        disabled ? 'opacity-60 pointer-events-none' : ''
      }`}
    >
      {INTENSITY_LEVELS.map((item, idx) => {
        const isActive = item.level === value

        return (
          <button
            key={item.level}
            ref={(el) => {
              buttonRefs.current[idx] = el
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={disabled}
            title={item.label}
            onClick={() => {
              if (!disabled && item.level !== value) {
                onChange(item.level)
              }
            }}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#121212] active:translate-x-[1px] active:translate-y-[1px] ${
              isActive
                ? 'bg-[#121212] text-white shadow-[1px_1px_0px_#121212]'
                : 'bg-transparent text-[#5C5C66] hover:bg-[#F2EDE0] hover:text-[#121212]'
            }`}
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: themeScale[item.level] }}
              className={`w-3 h-3 rounded-[3px] shrink-0 ${
                isActive ? 'border border-white/80' : 'border border-[#121212]/40'
              }`}
            />
            <span>{item.shortLabel}</span>
          </button>
        )
      })}
    </div>
  )
}
