import { CalendarPlus, Pencil, Trash2 } from 'lucide-react'
import type { EntryWithBalance } from '@shared/time'
import { formatMinutes } from '@shared/time'
import { monthLabel } from '@shared/months'
import { Badge } from '@renderer/components/ui/Badge'
import { Button } from '@renderer/components/ui/Button'

interface EntryTableProps {
  entries: EntryWithBalance[]
  loading: boolean
  onEdit: (entry: EntryWithBalance) => void
  onDelete: (entry: EntryWithBalance) => void
  onCreate: () => void
}

function balanceTone(value: number): 'positive' | 'negative' | 'neutral' {
  if (value > 0) return 'positive'
  if (value < 0) return 'negative'
  return 'neutral'
}

export function EntryTable({
  entries,
  loading,
  onEdit,
  onDelete,
  onCreate
}: EntryTableProps): React.JSX.Element {
  if (!loading && entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black/20 px-6 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-wine-500/15 text-wine-300 ring-1 ring-inset ring-wine-400/20">
          <CalendarPlus className="h-7 w-7" />
        </span>
        <h3 className="mt-4 text-sm font-semibold text-white">
          Nenhum lançamento ainda
        </h3>
        <p className="mt-1 max-w-sm text-sm text-white/50">
          Registre o total de horas positivas e devidas de um mês para começar a
          acompanhar seu saldo.
        </p>
        <Button
          variant="primary"
          className="mt-5"
          icon={<CalendarPlus className="h-4 w-4" />}
          onClick={onCreate}
        >
          Criar primeiro lançamento
        </Button>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/35 shadow-xl shadow-black/30 backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-left text-xs font-semibold uppercase tracking-wide text-white/40">
              <th className="px-6 py-3 font-semibold">Mês</th>
              <th className="px-4 py-3 text-right font-semibold">Horas positivas</th>
              <th className="px-4 py-3 text-right font-semibold">Horas devidas</th>
              <th className="px-4 py-3 text-right font-semibold">
                Saldo do mês
              </th>
              <th className="px-4 py-3 text-right font-semibold">Acumulado</th>
              <th className="px-6 py-3 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading && entries.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-sm text-white/40"
                >
                  Carregando lançamentos...
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-wine-500/15 text-xs font-semibold text-wine-200 ring-1 ring-inset ring-wine-400/20">
                        {String(entry.month).padStart(2, '0')}
                      </span>
                      <div className="leading-tight">
                        <p className="font-medium text-white">
                          {monthLabel(entry.month)}
                        </p>
                        <p className="text-xs text-white/40">{entry.year}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-white/70">
                    {formatMinutes(entry.creditsMinutes)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-white/70">
                    {formatMinutes(entry.debitsMinutes)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Badge tone={balanceTone(entry.balanceMinutes)}>
                      {formatMinutes(entry.balanceMinutes, true)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Badge tone={balanceTone(entry.cumulativeMinutes)}>
                      {formatMinutes(entry.cumulativeMinutes, true)}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${monthLabel(entry.month)} ${entry.year}`}
                        onClick={() => onEdit(entry)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir ${monthLabel(entry.month)} ${entry.year}`}
                        className="text-wine-300 hover:bg-wine-500/15 hover:text-wine-200"
                        onClick={() => onDelete(entry)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
