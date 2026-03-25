import { ipcMain, BrowserWindow } from 'electron'
import { IpcChannels } from '../../shared/ipc-channels'
import { SshConnectionManager } from '../ssh'
import { SshConnectParams } from '../../shared/models'

export function registerSshIpc(
  sshManager: SshConnectionManager,
  getMainWindow: () => BrowserWindow | null
): void {
  ipcMain.handle(
    IpcChannels.SSH_CONNECT,
    async (_event, params: SshConnectParams) => {
      try {
        const session = await sshManager.createSession(params)
        const win = getMainWindow()

        session.on('data', (data: Buffer) => {
          if (win && !win.isDestroyed()) {
            win.webContents.send(
              IpcChannels.SSH_DATA_TO_TERMINAL,
              session.sessionId,
              data
            )
          }
        })

        session.on('status', (info) => {
          if (win && !win.isDestroyed()) {
            win.webContents.send(IpcChannels.SSH_STATUS, info)
          }
        })

        session.on('close', () => {
          if (win && !win.isDestroyed()) {
            win.webContents.send(IpcChannels.SSH_STATUS, {
              ...session.info,
              status: 'disconnected'
            })
          }
        })

        return { success: true, sessionId: session.sessionId, info: session.info }
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Connection failed'
        }
      }
    }
  )

  ipcMain.on(
    IpcChannels.SSH_DATA_FROM_TERMINAL,
    (_event, sessionId: string, data: string) => {
      const session = sshManager.getSession(sessionId)
      if (session) {
        session.write(data)
      }
    }
  )

  ipcMain.on(
    IpcChannels.SSH_RESIZE,
    (_event, sessionId: string, cols: number, rows: number) => {
      const session = sshManager.getSession(sessionId)
      if (session) {
        session.resize(cols, rows)
      }
    }
  )

  ipcMain.handle(IpcChannels.SSH_DISCONNECT, (_event, sessionId: string) => {
    sshManager.disconnectSession(sessionId)
    return { success: true }
  })
}
