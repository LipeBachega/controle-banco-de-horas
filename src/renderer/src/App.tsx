import { useMemo, useState } from 'react'
import { Filter, Plus } from 'lucide-react'
import type { ApiResult, EntryInput, MonthEntry } from '@shared/types'
import { sumMinutes, withBalances } from '@shared/time'
import { Header } from '@renderer/components/layout/Header'
import { SummaryCards } from '@renderer/components/dashboard/SummaryCards'
import { EntryTable } from '@renderer/components/entries/EntryTable'
import { EntryFormModal } from '@renderer/components/entries/EntryFormModal'
import { DeleteConfirm } from '@renderer/components/entries/DeleteConfirm'
import { Button } from '@renderer/components/ui/Button'
import { Select } from '@renderer/components/ui/Input'
import { useToast } from '@renderer/components/ui/Toast'
import { useMonthEntries } from '@renderer/hooks/useMonthEntries'

type FormMode = 'create' | 'edit'

function App(): React.JSX.Element {
  const {
    entries,
    loading,
    error,
    create,
    update,
    remove,
    exportBackup,
    importBackup
  } = useMonthEntries()
  const { notify } = useToast()

  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [editing, setEditing] = useState<MonthEntry | null>(null)
  const [deleting, setDeleting] = useState<MonthEntry | null>(null)
  const [busy, setBusy] = useState(false)

  const years = useMemo(
    () => Array.from(new Set(entries.map((entry) => entry.year))).sort(
      (a, b) => b - a
    ),
    [entries]
  )

  const yearOptions = useMemo(() => {
    if (selectedYear !== 'all' && !years.includes(selectedYear)) {
      return [...years, selectedYear].sort((a, b) => b - a)
    }
    return years
  }, [years, selectedYear])

  const withBalance = useMemo(() => withBalances(entries), [entries])

  const visibleEntries = useMemo(
    () =>
      selectedYear === 'all'
        ? withBalance
        : withBalance.filter((entry) => entry.year === selectedYear),
    [withBalance, selectedYear]
  )

  const totals = useMemo(() => sumMinutes(visibleEntries), [visibleEntries])

  function openCreate(): void {
    setEditing(null)
    setFormMode('create')
    setFormOpen(true)
  }

  function openEdit(entry: MonthEntry): void {
    setEditing(entry)
    setFormMode('edit')
    setFormOpen(true)
  }

  function closeForm(): void {
    setFormOpen(false)
    setEditing(null)
  }

  async function handleSubmit(input: EntryInput): Promise<ApiResult<MonthEntry>> {
    const result =
      formMode === 'edit' && editing
        ? await update(editing.id, input)
        : await create(input)

    if (result.ok) {
      notify(
        formMode === 'edit'
          ? 'Lançamento atualizado com sucesso.'
          : 'Lançamento criado com sucesso.',
        'success'
      )
    }
    return result
  }

  async function handleDelete(entry: MonthEntry): Promise<void> {
    const result = await remove(entry.id)
    if (result.ok) {
      notify('Lançamento excluído.', 'success')
    } else {
      notify(result.message, 'error')
    }
  }

  async function handleExport(): Promise<void> {
    setBusy(true)
    try {
      const result = await exportBackup()
      if (!result.ok) {
        notify(result.message, 'error')
      } else if (result.data) {
        notify(`Backup exportado para ${result.data.path}`, 'success')
      }
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Erro ao exportar backup.',
        'error'
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleImport(): Promise<void> {
    const confirmed = window.confirm(
      'Importar um backup substituirá todos os dados atuais. Deseja continuar?'
    )
    if (!confirmed) return

    setBusy(true)
    try {
      const result = await importBackup()
      if (!result.ok) {
        notify(result.message, 'error')
      } else if (result.data.imported) {
        notify('Backup importado com sucesso.', 'success')
      }
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Erro ao importar backup.',
        'error'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-full">
      <Header onExport={handleExport} onImport={handleImport} busy={busy} />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-white">Visão geral</h2>
          <p className="text-sm text-white/50">
            Acompanhe o saldo acumulado e registre o total de cada mês.
          </p>
        </div>

        <div className="mt-6">
          <SummaryCards
            credits={totals.credits}
            debits={totals.debits}
            balance={totals.balance}
            count={visibleEntries.length}
            year={selectedYear}
          />
        </div>

        {error ? (
          <div className="mt-6 rounded-xl border border-wine-400/30 bg-wine-500/10 px-4 py-3 text-sm text-wine-100">
            {error}
          </div>
        ) : null}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">
              Lançamentos mensais
            </h3>
            <p className="text-xs text-white/50">
              Horas positivas menos horas devidas em cada mês.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <Select
                aria-label="Filtrar por ano"
                className="h-10 pl-9"
                value={String(selectedYear)}
                onChange={(event) =>
                  setSelectedYear(
                    event.target.value === 'all'
                      ? 'all'
                      : Number(event.target.value)
                  )
                }
              >
                <option value="all">Todos os anos</option>
                {yearOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={openCreate}
            >
              Novo lançamento
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <EntryTable
            entries={visibleEntries}
            loading={loading}
            onEdit={openEdit}
            onDelete={setDeleting}
            onCreate={openCreate}
          />
        </div>
      </main>

      <EntryFormModal
        open={formOpen}
        mode={formMode}
        initial={editing}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      <DeleteConfirm
        entry={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}

export default App
