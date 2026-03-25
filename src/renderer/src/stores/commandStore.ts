import { create } from 'zustand'
import { CommandGroup, Command } from '../../../shared/models'

interface CommandState {
  groups: CommandGroup[]
  commands: Command[]
  loading: boolean
  error: string | null

  fetchCommands: () => Promise<void>
  createGroup: (group: Partial<CommandGroup>) => Promise<void>
  updateGroup: (group: CommandGroup) => Promise<void>
  deleteGroup: (groupId: string) => Promise<void>
  updateCommand: (command: Command) => Promise<void>
  
  getGroupsForHost: (hostId: string) => CommandGroup[]
  getCommandsForGroup: (groupId: string) => Command[]
}

export const useCommandStore = create<CommandState>((set, get) => ({
  groups: [],
  commands: [],
  loading: false,
  error: null,

  fetchCommands: async () => {
    set({ loading: true, error: null })
    try {
      const { groups, commands } = await window.electronAPI.commands.list()
      set({ groups, commands, loading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to fetch commands',
        loading: false
      })
    }
  },

  createGroup: async (group: Partial<CommandGroup>) => {
    try {
      const newGroup = await window.electronAPI.commands.create(group)
      set((state) => ({ groups: [...state.groups, newGroup] }))
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to create group' })
    }
  },

  updateGroup: async (group: CommandGroup) => {
    try {
      await window.electronAPI.commands.update(group)
      set((state) => ({
        groups: state.groups.map((g) => (g.id === group.id ? group : g))
      }))
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to update group' })
    }
  },

  deleteGroup: async (groupId: string) => {
    try {
      await window.electronAPI.commands.delete(groupId)
      set((state) => ({
        groups: state.groups.filter((g) => g.id !== groupId),
        commands: state.commands.filter((c) => c.groupId !== groupId)
      }))
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to delete group' })
    }
  },

  updateCommand: async (command: Command) => {
    try {
      const updated = await window.electronAPI.commands.updateItem(command)
      set((state) => {
        const exists = state.commands.find((c) => c.id === updated.id)
        if (exists) {
          return {
            commands: state.commands.map((c) => (c.id === updated.id ? updated : c))
          }
        }
        return { commands: [...state.commands, updated] }
      })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to update command' })
    }
  },

  getGroupsForHost: (hostId: string) => {
    return get().groups.filter((g) => g.hostIds.includes(hostId))
  },

  getCommandsForGroup: (groupId: string) => {
    return get().commands.filter((c) => c.groupId === groupId)
  }
}))
