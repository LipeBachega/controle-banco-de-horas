import type { MonthEntry } from './types'

export function parseHHMM(value: string): number | null {
  const trimmed = value.trim()
  if (trimmed === '') return 0

  const match = /^(\d+):([0-5]\d)$/.exec(trimmed)
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  return hours * 60 + minutes
}

export function formatMinutes(total: number, withSign = false): string {
  const sign = total < 0 ? '-' : withSign && total > 0 ? '+' : ''
  const abs = Math.abs(Math.trunc(total))
  const hours = Math.floor(abs / 60)
  const minutes = abs % 60
  return `${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function minutesToInput(total: number): string {
  return formatMinutes(total)
}

export function entryBalance(entry: Pick<MonthEntry, 'creditsMinutes' | 'debitsMinutes'>): number {
  return entry.creditsMinutes - entry.debitsMinutes
}

export function sumMinutes(
  entries: Pick<MonthEntry, 'creditsMinutes' | 'debitsMinutes'>[]
): { credits: number; debits: number; balance: number } {
  const credits = entries.reduce((acc, entry) => acc + entry.creditsMinutes, 0)
  const debits = entries.reduce((acc, entry) => acc + entry.debitsMinutes, 0)
  return { credits, debits, balance: credits - debits }
}

export interface EntryWithBalance extends MonthEntry {
  balanceMinutes: number
  cumulativeMinutes: number
}

export function withBalances(entries: MonthEntry[]): EntryWithBalance[] {
  const sorted = [...entries].sort((a, b) =>
    a.year === b.year ? b.month - a.month : b.year - a.year
  )

  const ascending = [...sorted].sort((a, b) =>
    a.year === b.year ? a.month - b.month : a.year - b.year
  )

  let running = 0
  const cumulativeById = new Map<string, number>()
  for (const entry of ascending) {
    running += entryBalance(entry)
    cumulativeById.set(entry.id, running)
  }

  return sorted.map((entry) => ({
    ...entry,
    balanceMinutes: entryBalance(entry),
    cumulativeMinutes: cumulativeById.get(entry.id) ?? 0
  }))
}
