import type {
  ApiResult,
  EntriesFilter,
  EntryInput,
  ExportResult,
  ImportResult,
  MonthEntry
} from '@shared/types'

function client(): Window['api'] {
  if (!window.api) {
    throw new Error('API indisponível. Execute o aplicativo via Electron.')
  }
  return window.api
}

export const api = {
  list(filter?: EntriesFilter): Promise<ApiResult<MonthEntry[]>> {
    return client().entries.list(filter)
  },
  create(input: EntryInput): Promise<ApiResult<MonthEntry>> {
    return client().entries.create(input)
  },
  update(id: string, input: EntryInput): Promise<ApiResult<MonthEntry>> {
    return client().entries.update(id, input)
  },
  remove(id: string): Promise<ApiResult<null>> {
    return client().entries.remove(id)
  },
  exportBackup(): Promise<ApiResult<ExportResult | null>> {
    return client().backup.export()
  },
  importBackup(): Promise<ApiResult<ImportResult>> {
    return client().backup.import()
  }
}
