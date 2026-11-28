import { useCallback, useEffect, useState } from 'react'
import type {
  ApiResult,
  EntryInput,
  ExportResult,
  ImportResult,
  MonthEntry
} from '@shared/types'
import { api } from '@renderer/lib/api'

export function useMonthEntries(): {
  entries: MonthEntry[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
  create: (input: EntryInput) => Promise<ApiResult<MonthEntry>>
  update: (id: string, input: EntryInput) => Promise<ApiResult<MonthEntry>>
  remove: (id: string) => Promise<ApiResult<null>>
  exportBackup: () => Promise<ApiResult<ExportResult | null>>
  importBackup: () => Promise<ApiResult<ImportResult>>
} {
  const [entries, setEntries] = useState<MonthEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async (): Promise<void> => {
    setLoading(true)
    try {
      const result = await api.list()
      if (result.ok) {
        setEntries(result.data)
        setError(null)
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const create = useCallback(
    async (input: EntryInput): Promise<ApiResult<MonthEntry>> => {
      const result = await api.create(input)
      if (result.ok) await reload()
      return result
    },
    [reload]
  )

  const update = useCallback(
    async (id: string, input: EntryInput): Promise<ApiResult<MonthEntry>> => {
      const result = await api.update(id, input)
      if (result.ok) await reload()
      return result
    },
    [reload]
  )

  const remove = useCallback(
    async (id: string): Promise<ApiResult<null>> => {
      const result = await api.remove(id)
      if (result.ok) await reload()
      return result
    },
    [reload]
  )

  const exportBackup = useCallback(async (): Promise<
    ApiResult<ExportResult | null>
  > => {
    return api.exportBackup()
  }, [])

  const importBackup = useCallback(async (): Promise<ApiResult<ImportResult>> => {
    const result = await api.importBackup()
    if (result.ok) await reload()
    return result
  }, [reload])

  return {
    entries,
    loading,
    error,
    reload,
    create,
    update,
    remove,
    exportBackup,
    importBackup
  }
}
