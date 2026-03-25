import { ipcMain, dialog } from 'electron'
import Store from 'electron-store'
import * as crypto from 'crypto'
import * as fs from 'fs'
import { IpcChannels } from '../../shared/ipc-channels'

// Re-instantiate stores to access data
const connectionStore = new Store({ name: 'connections' })
const commandStore = new Store({ name: 'commands' })

// Encryption settings
const ALGORITHM = 'aes-256-cbc'
const SALT_SIZE = 16
const IV_SIZE = 16
const KEY_LEN = 32

function deriveKey(password: string, salt: Buffer): Buffer {
  return crypto.scryptSync(password, salt, KEY_LEN)
}

function encrypt(data: string, password: string): Buffer {
  const salt = crypto.randomBytes(SALT_SIZE)
  const iv = crypto.randomBytes(IV_SIZE)
  const key = deriveKey(password, salt)
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  const encrypted = Buffer.concat([cipher.update(data, 'utf8'), cipher.final()])
  
  // Format: [salt(16)][iv(16)][encrypted_data]
  return Buffer.concat([salt, iv, encrypted])
}

function decrypt(encryptedData: Buffer, password: string): string {
  const salt = encryptedData.subarray(0, SALT_SIZE)
  const iv = encryptedData.subarray(SALT_SIZE, SALT_SIZE + IV_SIZE)
  const ciphertext = encryptedData.subarray(SALT_SIZE + IV_SIZE)
  
  const key = deriveKey(password, salt)
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
  
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()])
  return decrypted.toString('utf8')
}

export function registerConfigIpc(): void {
  // Export Config
  ipcMain.handle(IpcChannels.CONFIG_EXPORT, async (_event, password: string) => {
    const { filePath } = await dialog.showSaveDialog({
      title: 'Export Configuration',
      defaultPath: `ssh-helper-config-${new Date().toISOString().split('T')[0]}.sshhelper`,
      filters: [{ name: 'SSH Helper Config', extensions: ['sshhelper'] }]
    })

    if (!filePath) return { success: false, error: 'Cancelled' }

    try {
      const data = {
        version: '1.0',
        connections: connectionStore.get('connections') || [],
        groups: commandStore.get('groups') || [],
        commands: commandStore.get('commands') || []
      }

      const encrypted = encrypt(JSON.stringify(data), password)
      fs.writeFileSync(filePath, encrypted)
      
      return { success: true }
    } catch (err) {
      console.error('Export failed:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' }
    }
  })

  // Import Config
  ipcMain.handle(IpcChannels.CONFIG_IMPORT, async (_event, password: string) => {
    const { filePaths } = await dialog.showOpenDialog({
      title: 'Import Configuration',
      filters: [{ name: 'SSH Helper Config', extensions: ['sshhelper'] }],
      properties: ['openFile']
    })

    if (!filePaths || filePaths.length === 0) return { success: false, error: 'Cancelled' }

    const filePath = filePaths[0]

    try {
      const encryptedData = fs.readFileSync(filePath)
      const decryptedJson = decrypt(encryptedData, password)
      const data = JSON.parse(decryptedJson)

      // Basic validation
      if (!data.connections || !data.groups || !data.commands) {
        throw new Error('Invalid configuration file format')
      }

      // Merge or Overwrite? The user said "匯入", usually implies adding or replacing.
      // Let's go with replacement/merge logic: 
      // For simplicity, we will merge connections and command groups.
      // To avoid duplicates, we can check by ID or remark/name.
      
      // Update Connections
      const existingConns = connectionStore.get('connections') as any[] || []
      const newConns = data.connections
      const mergedConns = [...existingConns]
      newConns.forEach((nc: any) => {
        if (!mergedConns.find(ec => ec.id === nc.id)) {
          mergedConns.push(nc)
        }
      })
      connectionStore.set('connections', mergedConns)

      // Update Commands
      const existingGroups = commandStore.get('groups') as any[] || []
      const existingCommands = commandStore.get('commands') as any[] || []
      
      data.groups.forEach((ng: any) => {
        if (!existingGroups.find(eg => eg.id === ng.id)) {
          existingGroups.push(ng)
        }
      })
      
      data.commands.forEach((nc: any) => {
        if (!existingCommands.find(ec => ec.id === nc.id)) {
          existingCommands.push(nc)
        }
      })
      
      commandStore.set('groups', existingGroups)
      commandStore.set('commands', existingCommands)

      return { success: true }
    } catch (err) {
      console.error('Import failed:', err)
      return { success: false, error: 'Decryption failed or invalid password' }
    }
  })
}
