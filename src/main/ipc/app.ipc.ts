import { ipcMain, BrowserWindow } from 'electron'
import { IpcChannels } from '../../shared/ipc-channels'

export function registerAppIpc(getMainWindow: () => BrowserWindow | null): void {
  ipcMain.on(IpcChannels.APP_SET_TITLE, (_event, title: string) => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) {
      win.setTitle(title)
    }
  })
}
