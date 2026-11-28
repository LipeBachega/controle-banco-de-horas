import { Clock, Download, Upload } from 'lucide-react'
import { Button } from '@renderer/components/ui/Button'

interface HeaderProps {
  onExport: () => void
  onImport: () => void
  busy?: boolean
}

export function Header({
  onExport,
  onImport,
  busy = false
}: HeaderProps): React.JSX.Element {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/30 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-wine-500 to-wine-800 text-white shadow-lg shadow-wine-950/60 ring-1 ring-inset ring-white/15">
            <Clock className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <h1 className="text-base font-semibold text-white">
              Banco de Horas
            </h1>
            <p className="hidden text-xs text-white/50 sm:block">
              Horas positivas e devidas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<Upload className="h-4 w-4" />}
            aria-label="Importar backup"
            onClick={onImport}
            disabled={busy}
          >
            <span className="hidden sm:inline">Importar</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Download className="h-4 w-4" />}
            aria-label="Exportar backup"
            onClick={onExport}
            disabled={busy}
          >
            <span className="hidden sm:inline">Exportar</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
