import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@renderer/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-wine-500 to-wine-700 text-white shadow-lg shadow-wine-950/50 ring-1 ring-inset ring-white/10 hover:from-wine-400 hover:to-wine-600 active:from-wine-600 active:to-wine-800',
  secondary:
    'border border-white/10 bg-white/5 text-white/80 shadow-sm hover:bg-white/10 hover:text-white active:bg-white/15',
  ghost: 'text-white/60 hover:bg-white/5 hover:text-white active:bg-white/10',
  danger:
    'bg-wine-800 text-wine-50 shadow-sm ring-1 ring-inset ring-wine-400/30 hover:bg-wine-700 active:bg-wine-900'
}

const sizes: Record<Size, string> = {
  sm: 'h-8 gap-1.5 px-3 text-xs',
  md: 'h-10 gap-2 px-4 text-sm',
  icon: 'h-8 w-8 justify-center'
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  className,
  children,
  ...props
}: ButtonProps): React.JSX.Element {
  return (
    <button
      className={cn(
        'inline-flex items-center rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#140508] disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
