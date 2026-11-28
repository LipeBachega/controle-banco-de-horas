import type { ReactNode } from 'react'
import { cn } from '@renderer/lib/cn'

type Tone = 'positive' | 'negative' | 'neutral' | 'info'

const tones: Record<Tone, string> = {
  positive: 'bg-white/10 text-white ring-white/20',
  negative: 'bg-wine-500/15 text-wine-200 ring-wine-400/30',
  neutral: 'bg-white/5 text-white/60 ring-white/10',
  info: 'bg-wine-500/15 text-wine-200 ring-wine-400/30'
}

interface BadgeProps {
  tone?: Tone
  children: ReactNode
  className?: string
}

export function Badge({
  tone = 'neutral',
  children,
  className
}: BadgeProps): React.JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  )
}
