import { ipcMain } from 'electron'
import { exportBackup, importBackup } from '../backup'

export function registerBackupHandlers(): void {
  ipcMain.handle('backup:export', () => exportBackup())
  ipcMain.handle('backup:import', () => importBackup())
}
