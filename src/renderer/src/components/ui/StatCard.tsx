import type { ReactNode } from 'react'
import { cn } from '@renderer/lib/cn'

type Tone = 'wine' | 'neutral'

const iconTones: Record<Tone, string> = {
  wine: 'bg-wine-500/15 text-wine-300 ring-1 ring-inset ring-wine-400/20',
  neutral: 'bg-white/10 text-white/70 ring-1 ring-inset ring-white/10'
}

interface StatCardProps {
  title: string
  value: string
  hint?: string
  icon: ReactNode
  tone?: Tone
  valueClassName?: string
}

export function StatCard({
  title,
  value,
  hint,
  icon,
  tone = 'neutral',
  valueClassName
}: StatCardProps): React.JSX.Element {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/35 p-5 shadow-xl shadow-black/30 backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/45">
            {title}
          </p>
          <p
            className={cn(
              'mt-2 truncate text-2xl font-semibold tabular-nums text-white',
              valueClassName
            )}
          >
            {value}
          </p>
          {hint ? <p className="mt-1 text-xs text-white/40">{hint}</p> : null}
        </div>
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            iconTones[tone]
          )}
        >
          {icon}
        </span>
      </div>
    </div>
  )
}
