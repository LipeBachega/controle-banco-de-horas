import { copyFile, open } from 'fs/promises'
import { dialog } from 'electron'
import { closeDb, databasePath, initDb } from './db'
import type { ApiResult, ExportResult, ImportResult } from '@shared/types'

const SQLITE_HEADER = 'SQLite format 3'

function timestamp(): string {
  const now = new Date()
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )}-${pad(now.getHours())}${pad(now.getMinutes())}`
}

async function isSqliteFile(path: string): Promise<boolean> {
  const handle = await open(path, 'r')
  try {
    const buffer = Buffer.alloc(SQLITE_HEADER.length)
    await handle.read(buffer, 0, buffer.length, 0)
    return buffer.toString('utf8') === SQLITE_HEADER
  } finally {
    await handle.close()
  }
}

export async function exportBackup(): Promise<ApiResult<ExportResult | null>> {
  const result = await dialog.showSaveDialog({
    title: 'Exportar backup',
    defaultPath: `banco-de-horas-${timestamp()}.sqlite`,
    filters: [
      { name: 'Banco SQLite', extensions: ['sqlite', 'db'] },
      { name: 'Todos os arquivos', extensions: ['*'] }
    ]
  })

  if (result.canceled || !result.filePath) {
    return { ok: true, data: null }
  }

  try {
    await copyFile(databasePath(), result.filePath)
    return { ok: true, data: { path: result.filePath } }
  } catch (error) {
    console.error('exportBackup', error)
    return {
      ok: false,
      code: 'INTERNAL',
      message: 'Não foi possível exportar o backup.'
    }
  }
}

export async function importBackup(): Promise<ApiResult<ImportResult>> {
  const result = await dialog.showOpenDialog({
    title: 'Importar backup',
    properties: ['openFile'],
    filters: [
      { name: 'Banco SQLite', extensions: ['sqlite', 'db'] },
      { name: 'Todos os arquivos', extensions: ['*'] }
    ]
  })

  if (result.canceled || result.filePaths.length === 0) {
    return { ok: true, data: { imported: false } }
  }

  const source = result.filePaths[0]

  try {
    if (!(await isSqliteFile(source))) {
      return {
        ok: false,
        code: 'VALIDATION',
        message: 'O arquivo selecionado não é um banco SQLite válido.'
      }
    }

    await closeDb()
    const target = databasePath()
    await copyFile(target, `${target}.bak`).catch(() => undefined)
    await copyFile(source, target)
    await initDb()

    return { ok: true, data: { imported: true } }
  } catch (error) {
    console.error('importBackup', error)
    await initDb().catch(() => undefined)
    return {
      ok: false,
      code: 'INTERNAL',
      message: 'Não foi possível importar o backup.'
    }
  }
}
