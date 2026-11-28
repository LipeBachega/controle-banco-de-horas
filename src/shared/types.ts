export interface MonthEntry {
  id: string
  year: number
  month: number
  creditsMinutes: number
  debitsMinutes: number
  updatedAt: string
}

export interface EntryInput {
  year: number
  month: number
  creditsMinutes: number
  debitsMinutes: number
}

export interface EntriesFilter {
  year?: number
}

export type ApiErrorCode =
  | 'VALIDATION'
  | 'DUPLICATE_MONTH'
  | 'NOT_FOUND'
  | 'INTERNAL'

export interface ApiSuccess<T> {
  ok: true
  data: T
}

export interface ApiFailure {
  ok: false
  code: ApiErrorCode
  message: string
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure

export interface ExportResult {
  path: string
}

export interface ImportResult {
  imported: boolean
}

export interface Api {
  entries: {
    list(filter?: EntriesFilter): Promise<ApiResult<MonthEntry[]>>
    create(input: EntryInput): Promise<ApiResult<MonthEntry>>
    update(id: string, input: EntryInput): Promise<ApiResult<MonthEntry>>
    remove(id: string): Promise<ApiResult<null>>
  }
  backup: {
    export(): Promise<ApiResult<ExportResult | null>>
    import(): Promise<ApiResult<ImportResult>>
  }
}
