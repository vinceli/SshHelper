import { BrowserWindow } from 'electron'
import { SshConnectionManager } from '../ssh'
import { registerSshIpc } from './ssh.ipc'
import { registerCommandIpc } from './command.ipc'
import { registerConnectionIpc } from './connection.ipc'
import { registerConfigIpc } from './config.ipc'
import { registerAppIpc } from './app.ipc'

export function registerAllIpc(
  sshManager: SshConnectionManager,
  getMainWindow: () => BrowserWindow | null
): void {
  registerSshIpc(sshManager, getMainWindow)
  registerCommandIpc()
  registerConnectionIpc()
  registerConfigIpc()
  registerAppIpc(getMainWindow)
}
