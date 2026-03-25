import { create } from 'zustand'
import { SshSessionInfo, SshConnectParams, SshConnection } from '../../../shared/models'

interface TerminalTab {
  sessionId: string
  title: string
  info: SshSessionInfo
  initialGroupId?: string
}

interface ConnectionState {
  tabs: TerminalTab[]
  savedConnections: SshConnection[]
  activeTabId: string | null
  connecting: boolean
  loading: boolean
  error: string | null

  fetchSavedConnections: () => Promise<void>
  saveConnection: (conn: Partial<SshConnection>) => Promise<void>
  deleteSavedConnection: (id: string) => Promise<void>
  
  connect: (params: SshConnectParams) => Promise<void>
  disconnect: (sessionId: string) => Promise<void>
  setActiveTab: (sessionId: string) => void
  closeTab: (sessionId: string) => void
  updateSessionStatus: (info: SshSessionInfo) => void
  clearError: () => void
}

export const useConnectionStore = create<ConnectionState>((set, get) => ({
  tabs: [],
  savedConnections: [],
  activeTabId: null,
  connecting: false,
  loading: false,
  error: null,

  fetchSavedConnections: async () => {
    set({ loading: true, error: null })
    try {
      const connections = await window.electronAPI.db.connections.list()
      set({ savedConnections: connections, loading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to fetch connections',
        loading: false
      })
    }
  },

  saveConnection: async (conn: Partial<SshConnection>) => {
    try {
      if (conn.id) {
        const updated = await window.electronAPI.db.connections.update(conn as SshConnection)
        set((state) => ({
          savedConnections: state.savedConnections.map((c) => (c.id === updated.id ? updated : c))
        }))
      } else {
        const created = await window.electronAPI.db.connections.create(conn)
        set((state) => ({ savedConnections: [...state.savedConnections, created] }))
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to save connection' })
    }
  },

  deleteSavedConnection: async (id: string) => {
    try {
      await window.electronAPI.db.connections.delete(id)
      set((state) => ({
        savedConnections: state.savedConnections.filter((c) => c.id !== id)
      }))
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to delete connection' })
    }
  },

  connect: async (params: SshConnectParams) => {
    set({ connecting: true, error: null })
    try {
      const result = await window.electronAPI.ssh.connect(params)
      if (result.success) {
        const tab: TerminalTab = {
          sessionId: result.sessionId,
          title: params.remarks || `${params.username}@${params.host}`,
          info: result.info,
          initialGroupId: params.initialGroupId
        }
        set((state) => ({
          tabs: [...state.tabs, tab],
          activeTabId: result.sessionId,
          connecting: false
        }))
      } else {
        set({ error: result.error, connecting: false })
      }
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Connection failed',
        connecting: false
      })
    }
  },

  disconnect: async (sessionId: string) => {
    await window.electronAPI.ssh.disconnect(sessionId)
    const state = get()
    const remaining = state.tabs.filter((t) => t.sessionId !== sessionId)
    set({
      tabs: remaining,
      activeTabId:
        state.activeTabId === sessionId
          ? remaining[remaining.length - 1]?.sessionId ?? null
          : state.activeTabId
    })
  },

  setActiveTab: (sessionId: string) => {
    set({ activeTabId: sessionId })
  },

  closeTab: (sessionId: string) => {
    get().disconnect(sessionId)
  },

  updateSessionStatus: (info: SshSessionInfo) => {
    set((state) => ({
      tabs: state.tabs.map((tab) =>
        tab.sessionId === info.sessionId ? { ...tab, info } : tab
      )
    }))
  },

  clearError: () => set({ error: null })
}))
