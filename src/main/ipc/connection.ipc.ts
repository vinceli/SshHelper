import { ipcMain } from 'electron'
import Store from 'electron-store'
import { IpcChannels } from '../../shared/ipc-channels'
import { SshConnection } from '../../shared/models'
import { v4 as uuidv4 } from 'uuid'

const store = new Store({
  name: 'connections',
  defaults: {
    connections: []
  }
})

export function registerConnectionIpc(): void {
  // List all saved connections
  ipcMain.handle(IpcChannels.CONN_LIST, () => {
    return store.get('connections') as SshConnection[]
  })

  // Create or Update Connection
  ipcMain.handle(IpcChannels.CONN_CREATE, (_event, connection: Partial<SshConnection>) => {
    const connections = store.get('connections') as SshConnection[]
    const newConn = {
      ...connection,
      id: connection.id || uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as SshConnection
    
    store.set('connections', [...connections, newConn])
    return newConn
  })

  ipcMain.handle(IpcChannels.CONN_UPDATE, (_event, connection: SshConnection) => {
    const connections = store.get('connections') as SshConnection[]
    const updated = {
      ...connection,
      updatedAt: new Date().toISOString()
    }
    const updatedConnections = connections.map(c => c.id === connection.id ? updated : c)
    store.set('connections', updatedConnections)
    return updated
  })

  // Delete Connection
  ipcMain.handle(IpcChannels.CONN_DELETE, (_event, id: string) => {
    const connections = store.get('connections') as SshConnection[]
    store.set('connections', connections.filter(c => c.id !== id))
    return { success: true }
  })
}
