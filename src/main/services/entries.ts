import { UniqueConstraintError } from 'sequelize'
import { MonthEntry } from '../models/MonthEntry'
import type {
  ApiFailure,
  ApiResult,
  EntriesFilter,
  EntryInput,
  MonthEntry as MonthEntryDTO
} from '@shared/types'

const MIN_YEAR = 2000
const MAX_YEAR = 2100
const MAX_MINUTES = 100_000

function toDTO(entry: MonthEntry): MonthEntryDTO {
  return {
    id: entry.id,
    year: entry.year,
    month: entry.month,
    creditsMinutes: entry.creditsMinutes,
    debitsMinutes: entry.debitsMinutes,
    updatedAt: entry.updatedAt.toISOString()
  }
}

function failure(
  code: ApiFailure['code'],
  message: string
): ApiFailure {
  return { ok: false, code, message }
}

function validateInput(
  input: unknown
): { ok: true; value: EntryInput } | ApiFailure {
  if (typeof input !== 'object' || input === null) {
    return failure('VALIDATION', 'Dados inválidos.')
  }

  const { year, month, creditsMinutes, debitsMinutes } = input as Record<
    string,
    unknown
  >

  if (!Number.isInteger(year) || (year as number) < MIN_YEAR || (year as number) > MAX_YEAR) {
    return failure('VALIDATION', `Ano deve estar entre ${MIN_YEAR} e ${MAX_YEAR}.`)
  }
  if (!Number.isInteger(month) || (month as number) < 1 || (month as number) > 12) {
    return failure('VALIDATION', 'Mês deve estar entre 1 e 12.')
  }
  if (
    !Number.isInteger(creditsMinutes) ||
    (creditsMinutes as number) < 0 ||
    (creditsMinutes as number) > MAX_MINUTES
  ) {
    return failure('VALIDATION', 'Horas positivas inválidas.')
  }
  if (
    !Number.isInteger(debitsMinutes) ||
    (debitsMinutes as number) < 0 ||
    (debitsMinutes as number) > MAX_MINUTES
  ) {
    return failure('VALIDATION', 'Horas devidas inválidas.')
  }

  return {
    ok: true,
    value: {
      year: year as number,
      month: month as number,
      creditsMinutes: creditsMinutes as number,
      debitsMinutes: debitsMinutes as number
    }
  }
}

export async function listEntries(
  filter: EntriesFilter = {}
): Promise<ApiResult<MonthEntryDTO[]>> {
  try {
    const where: Record<string, number> = {}
    if (filter.year !== undefined) {
      if (!Number.isInteger(filter.year)) {
        return failure('VALIDATION', 'Ano do filtro inválido.')
      }
      where.year = filter.year
    }

    const entries = await MonthEntry.findAll({
      where,
      order: [
        ['year', 'DESC'],
        ['month', 'DESC']
      ]
    })

    return { ok: true, data: entries.map(toDTO) }
  } catch (error) {
    console.error('listEntries', error)
    return failure('INTERNAL', 'Não foi possível carregar os lançamentos.')
  }
}

export async function createEntry(
  input: unknown
): Promise<ApiResult<MonthEntryDTO>> {
  const validation = validateInput(input)
  if (!validation.ok) return validation

  try {
    const entry = await MonthEntry.create(validation.value)
    return { ok: true, data: toDTO(entry) }
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return failure('DUPLICATE_MONTH', 'Já existe um lançamento para esse mês.')
    }
    console.error('createEntry', error)
    return failure('INTERNAL', 'Não foi possível salvar o lançamento.')
  }
}

export async function updateEntry(
  id: string,
  input: unknown
): Promise<ApiResult<MonthEntryDTO>> {
  const validation = validateInput(input)
  if (!validation.ok) return validation

  try {
    const entry = await MonthEntry.findByPk(id)
    if (!entry) {
      return failure('NOT_FOUND', 'Lançamento não encontrado.')
    }

    entry.year = validation.value.year
    entry.month = validation.value.month
    entry.creditsMinutes = validation.value.creditsMinutes
    entry.debitsMinutes = validation.value.debitsMinutes
    await entry.save()

    return { ok: true, data: toDTO(entry) }
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return failure('DUPLICATE_MONTH', 'Já existe um lançamento para esse mês.')
    }
    console.error('updateEntry', error)
    return failure('INTERNAL', 'Não foi possível atualizar o lançamento.')
  }
}

export async function removeEntry(id: string): Promise<ApiResult<null>> {
  try {
    const removed = await MonthEntry.destroy({ where: { id } })
    if (removed === 0) {
      return failure('NOT_FOUND', 'Lançamento não encontrado.')
    }
    return { ok: true, data: null }
  } catch (error) {
    console.error('removeEntry', error)
    return failure('INTERNAL', 'Não foi possível excluir o lançamento.')
  }
}
