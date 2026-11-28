import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode
} from 'react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@renderer/lib/cn'

type ToastTone = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  tone: ToastTone
  message: string
}

interface ToastContextValue {
  notify: (message: string, tone?: ToastTone) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const toneStyles: Record<ToastTone, string> = {
  success: 'border-white/15 bg-white/10 text-white',
  error: 'border-wine-400/30 bg-wine-950/90 text-wine-100',
  info: 'border-wine-400/25 bg-wine-900/70 text-wine-100'
}

const icons: Record<ToastTone, React.JSX.Element> = {
  success: <CheckCircle2 className="h-5 w-5 shrink-0 text-white/90" />,
  error: <XCircle className="h-5 w-5 shrink-0 text-wine-300" />,
  info: <Info className="h-5 w-5 shrink-0 text-wine-300" />
}

export function ToastProvider({
  children
}: {
  children: ReactNode
}): React.JSX.Element {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number): void => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (message: string, tone: ToastTone = 'info'): void => {
      const id = nextId.current++
      setToasts((current) => [...current, { id, tone, message }])
      window.setTimeout(() => dismiss(id), 4500)
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-80 flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xl shadow-black/40 backdrop-blur-md',
              toneStyles[toast.tone]
            )}
          >
            {icons[toast.tone]}
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              aria-label="Fechar aviso"
              className="rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
              onClick={() => dismiss(toast.id)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast deve ser usado dentro de ToastProvider.')
  }
  return context
}
