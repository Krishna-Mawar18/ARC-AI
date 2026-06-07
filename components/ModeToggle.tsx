'use client'

import type { ChatMode } from '@/types'

interface ModeToggleProps {
  mode: ChatMode
  onModeChange: (mode: ChatMode) => void
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  return (
    <div className="flex rounded-full border border-border bg-background p-0.5 w-max">
      <button
        onClick={() => onModeChange('research')}
        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
          mode === 'research'
            ? 'bg-accent text-white shadow-sm'
            : 'text-muted hover:text-primary'
        }`}
      >
        Research
      </button>
      <button
        onClick={() => onModeChange('study')}
        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
          mode === 'study'
            ? 'bg-accent text-white shadow-sm'
            : 'text-muted hover:text-primary'
        }`}
      >
        Study
      </button>
    </div>
  )
}
