import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannels } from '../shared/ipc-channels'
import { SshConnectParams, CommandGroup, Command, SshConnection } from '../shared/models'

const api = {
  ssh: {
    connect: (params: SshConnectParams) =>
      ipcRenderer.invoke(IpcChannels.SSH_CONNECT, params),

    disconnect: (sessionId: string) =>
      ipcRenderer.invoke(IpcChannels.SSH_DISCONNECT, sessionId),

    sendData: (sessionId: string, data: string) =>
      ipcRenderer.send(IpcChannels.SSH_DATA_FROM_TERMINAL, sessionId, data),

    resize: (sessionId: string, cols: number, rows: number) =>
      ipcRenderer.send(IpcChannels.SSH_RESIZE, sessionId, cols, rows),

    onData: (callback: (sessionId: string, data: string | Uint8Array) => void) => {
      const listener = (
        _event: Electron.IpcRendererEvent,
        sessionId: string,
        data: string | Uint8Array
      ): void => {
        callback(sessionId, data)
      }
      ipcRenderer.on(IpcChannels.SSH_DATA_TO_TERMINAL, listener)
      return () => {
        ipcRenderer.removeListener(IpcChannels.SSH_DATA_TO_TERMINAL, listener)
      }
    },

    onStatus: (callback: (info: unknown) => void) => {
      const listener = (
        _event: Electron.IpcRendererEvent,
        info: unknown
      ): void => {
        callback(info)
      }
      ipcRenderer.on(IpcChannels.SSH_STATUS, listener)
      return () => {
        ipcRenderer.removeListener(IpcChannels.SSH_STATUS, listener)
      }
    }
  },
  commands: {
    list: () => ipcRenderer.invoke(IpcChannels.CMD_LIST),
    create: (group: Partial<CommandGroup>) =>
      ipcRenderer.invoke(IpcChannels.CMD_CREATE, group),
    update: (group: CommandGroup) => ipcRenderer.invoke(IpcChannels.CMD_UPDATE, group),
    delete: (groupId: string) => ipcRenderer.invoke(IpcChannels.CMD_DELETE, groupId),
    updateItem: (command: Command) =>
      ipcRenderer.invoke(IpcChannels.CMD_UPDATE + ':item', command)
  },
  db: {
    connections: {
      list: () => ipcRenderer.invoke(IpcChannels.CONN_LIST),
      create: (conn: Partial<SshConnection>) => ipcRenderer.invoke(IpcChannels.CONN_CREATE, conn),
      update: (conn: SshConnection) => ipcRenderer.invoke(IpcChannels.CONN_UPDATE, conn),
      delete: (id: string) => ipcRenderer.invoke(IpcChannels.CONN_DELETE, id)
    }
  },
  config: {
    export: (password: string) => ipcRenderer.invoke(IpcChannels.CONFIG_EXPORT, password),
    import: (password: string) => ipcRenderer.invoke(IpcChannels.CONFIG_IMPORT, password)
  },
  app: {
    setTitle: (title: string) => ipcRenderer.send(IpcChannels.APP_SET_TITLE, title)
  }
}

export type ElectronAPI = typeof api

contextBridge.exposeInMainWorld('electronAPI', api)
