import { ipcMain } from 'electron'
import Store from 'electron-store'
import { IpcChannels } from '../../shared/ipc-channels'
import { CommandGroup, Command } from '../../shared/models'
import { v4 as uuidv4 } from 'uuid'

const store = new Store({
  name: 'commands',
  defaults: {
    groups: [],
    commands: []
  }
})

export function registerCommandIpc(): void {
  // List all command groups
  ipcMain.handle(IpcChannels.CMD_LIST, () => {
    const groups = store.get('groups') as CommandGroup[]
    const allCommands = store.get('commands') as Command[]
    
    // Attach commands to groups for convenience if needed, 
    // or just return both lists.
    return { groups, commands: allCommands }
  })

  // Create or Update Command Group
  ipcMain.handle(IpcChannels.CMD_CREATE, (_event, group: Partial<CommandGroup>) => {
    const groups = store.get('groups') as CommandGroup[]
    const newGroup = {
      ...group,
      id: group.id || uuidv4(),
      createdAt: new Date().toISOString()
    } as CommandGroup
    
    store.set('groups', [...groups, newGroup])
    return newGroup
  })

  ipcMain.handle(IpcChannels.CMD_UPDATE, (_event, group: CommandGroup) => {
    const groups = store.get('groups') as CommandGroup[]
    const updatedGroups = groups.map(g => g.id === group.id ? group : g)
    store.set('groups', updatedGroups)
    return group
  })

  // Delete Command Group
  ipcMain.handle(IpcChannels.CMD_DELETE, (_event, groupId: string) => {
    const groups = store.get('groups') as CommandGroup[]
    const commands = store.get('commands') as Command[]
    
    store.set('groups', groups.filter(g => g.id !== groupId))
    store.set('commands', commands.filter(c => c.groupId !== groupId))
    return { success: true }
  })

  // Command Operations
  ipcMain.handle(IpcChannels.CMD_UPDATE + ':item', (_event, command: Command) => {
    const commands = store.get('commands') as Command[]
    const exists = commands.find(c => c.id === command.id)
    
    if (exists) {
      store.set('commands', commands.map(c => c.id === command.id ? command : c))
    } else {
      store.set('commands', [...commands, { ...command, id: command.id || uuidv4() }])
    }
    return command
  })
}
