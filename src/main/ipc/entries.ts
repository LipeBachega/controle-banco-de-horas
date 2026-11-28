import { ipcMain } from 'electron'
import type { EntriesFilter, EntryInput } from '@shared/types'
import {
  createEntry,
  listEntries,
  removeEntry,
  updateEntry
} from '../services/entries'

export function registerEntryHandlers(): void {
  ipcMain.handle('entries:list', (_event, filter?: EntriesFilter) =>
    listEntries(filter)
  )

  ipcMain.handle('entries:create', (_event, input: EntryInput) =>
    createEntry(input)
  )

  ipcMain.handle('entries:update', (_event, id: string, input: EntryInput) =>
    updateEntry(id, input)
  )

  ipcMain.handle('entries:remove', (_event, id: string) => removeEntry(id))
}
