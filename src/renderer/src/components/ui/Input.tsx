import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes
} from 'react'
import { cn } from '@renderer/lib/cn'

interface FieldProps {
  label: string
  htmlFor?: string
  error?: string
  hint?: string
  children: ReactNode
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children
}: FieldProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-xs font-semibold uppercase tracking-wide text-white/45"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-wine-300">{error}</p>
      ) : hint ? (
        <p className="text-xs text-white/35">{hint}</p>
      ) : null}
    </div>
  )
}

const baseField =
  'h-10 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-white shadow-sm transition-colors placeholder:text-white/25 focus:border-wine-500/70 focus:outline-none focus:ring-2 focus:ring-wine-400/25 disabled:cursor-not-allowed disabled:bg-white/[0.02]'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={cn(
        baseField,
        invalid
          ? 'border-wine-400/70 focus:border-wine-400 focus:ring-wine-400/30'
          : '',
        className
      )}
      {...props}
    />
  )
})

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { invalid, className, children, ...props },
  ref
) {
  return (
    <select
      ref={ref}
      className={cn(
        baseField,
        'cursor-pointer pr-8',
        invalid
          ? 'border-wine-400/70 focus:border-wine-400 focus:ring-wine-400/30'
          : '',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
})
