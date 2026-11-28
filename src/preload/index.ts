import { contextBridge, ipcRenderer } from 'electron'
import type { Api, EntriesFilter, EntryInput } from '@shared/types'

const api: Api = {
  entries: {
    list: (filter?: EntriesFilter) => ipcRenderer.invoke('entries:list', filter),
    create: (input: EntryInput) => ipcRenderer.invoke('entries:create', input),
    update: (id: string, input: EntryInput) =>
      ipcRenderer.invoke('entries:update', id, input),
    remove: (id: string) => ipcRenderer.invoke('entries:remove', id)
  },
  backup: {
    export: () => ipcRenderer.invoke('backup:export'),
    import: () => ipcRenderer.invoke('backup:import')
  }
}

contextBridge.exposeInMainWorld('api', api)
