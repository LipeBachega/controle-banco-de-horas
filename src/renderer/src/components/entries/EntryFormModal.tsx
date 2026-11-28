import { useEffect, useState, type FormEvent } from 'react'
import type { ApiResult, EntryInput, MonthEntry } from '@shared/types'
import { formatMinutes, minutesToInput, parseHHMM } from '@shared/time'
import { MONTHS } from '@shared/months'
import { Field, Input, Select } from '@renderer/components/ui/Input'
import { Modal } from '@renderer/components/ui/Modal'
import { Button } from '@renderer/components/ui/Button'

interface EntryFormModalProps {
  open: boolean
  mode: 'create' | 'edit'
  initial?: MonthEntry | null
  onClose: () => void
  onSubmit: (input: EntryInput) => Promise<ApiResult<MonthEntry>>
}

interface FormErrors {
  year?: string
  credits?: string
  debits?: string
}

const MIN_YEAR = 2000
const MAX_YEAR = 2100

export function EntryFormModal({
  open,
  mode,
  initial,
  onClose,
  onSubmit
}: EntryFormModalProps): React.JSX.Element {
  const now = new Date()
  const [year, setYear] = useState(String(now.getFullYear()))
  const [month, setMonth] = useState(String(now.getMonth() + 1))
  const [credits, setCredits] = useState('')
  const [debits, setDebits] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setServerError(null)
    if (mode === 'edit' && initial) {
      setYear(String(initial.year))
      setMonth(String(initial.month))
      setCredits(minutesToInput(initial.creditsMinutes))
      setDebits(minutesToInput(initial.debitsMinutes))
    } else {
      const today = new Date()
      setYear(String(today.getFullYear()))
      setMonth(String(today.getMonth() + 1))
      setCredits('')
      setDebits('')
    }
  }, [open, mode, initial])

  const parsedCredits = parseHHMM(credits)
  const parsedDebits = parseHHMM(debits)
  const preview =
    parsedCredits !== null && parsedDebits !== null
      ? parsedCredits - parsedDebits
      : null

  function validate(): EntryInput | null {
    const nextErrors: FormErrors = {}
    const yearNumber = Number(year)
    const creditsMinutes = parseHHMM(credits)
    const debitsMinutes = parseHHMM(debits)

    if (
      !Number.isInteger(yearNumber) ||
      yearNumber < MIN_YEAR ||
      yearNumber > MAX_YEAR
    ) {
      nextErrors.year = `Informe um ano entre ${MIN_YEAR} e ${MAX_YEAR}.`
    }
    if (creditsMinutes === null) {
      nextErrors.credits = 'Use o formato HH:MM (ex: 12:30).'
    }
    if (debitsMinutes === null) {
      nextErrors.debits = 'Use o formato HH:MM (ex: 01:15).'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return null

    return {
      year: yearNumber,
      month: Number(month),
      creditsMinutes: creditsMinutes as number,
      debitsMinutes: debitsMinutes as number
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setServerError(null)
    const input = validate()
    if (!input) return

    setSubmitting(true)
    try {
      const result = await onSubmit(input)
      if (!result.ok) {
        setServerError(result.message)
        if (result.code === 'DUPLICATE_MONTH') {
          setErrors((current) => ({
            ...current,
            year: result.message
          }))
        }
        return
      }
      onClose()
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'Erro inesperado ao salvar.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title={mode === 'edit' ? 'Editar lançamento' : 'Novo lançamento'}
      description="Informe o total de horas positivas e devidas do mês."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            type="submit"
            form="entry-form"
            disabled={submitting}
          >
            {submitting ? 'Salvando...' : 'Salvar lançamento'}
          </Button>
        </>
      }
    >
      <form
        id="entry-form"
        className="flex flex-col gap-4"
        onSubmit={handleSubmit}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_8rem]">
          <Field label="Mês" htmlFor="entry-month">
            <Select
              id="entry-month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            >
              {MONTHS.map((name, index) => (
                <option key={name} value={index + 1}>
                  {name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Ano" htmlFor="entry-year" error={errors.year}>
            <Input
              id="entry-year"
              type="number"
              min={MIN_YEAR}
              max={MAX_YEAR}
              value={year}
              invalid={Boolean(errors.year)}
              onChange={(event) => setYear(event.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Horas positivas"
            htmlFor="entry-credits"
            error={errors.credits}
            hint="Horas positivas acumuladas no mês"
          >
            <Input
              id="entry-credits"
              inputMode="numeric"
              placeholder="00:00"
              value={credits}
              invalid={Boolean(errors.credits)}
              onChange={(event) => setCredits(event.target.value)}
            />
          </Field>
          <Field
            label="Horas devidas"
            htmlFor="entry-debits"
            error={errors.debits}
            hint="Horas devidas descontadas no mês"
          >
            <Input
              id="entry-debits"
              inputMode="numeric"
              placeholder="00:00"
              value={debits}
              invalid={Boolean(errors.debits)}
              onChange={(event) => setDebits(event.target.value)}
            />
          </Field>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-white/40">
            Saldo do mês
          </span>
          <span
            className={
              preview === null
                ? 'text-sm font-semibold text-white/35'
                : preview >= 0
                  ? 'text-sm font-semibold text-white'
                  : 'text-sm font-semibold text-wine-300'
            }
          >
            {preview === null ? '--:--' : formatMinutes(preview, true)}
          </span>
        </div>

        {serverError ? (
          <p className="rounded-lg border border-wine-400/25 bg-wine-500/10 px-3 py-2 text-xs font-medium text-wine-200">
            {serverError}
          </p>
        ) : null}
      </form>
    </Modal>
  )
}
