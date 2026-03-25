export type AuthMethod = 'password' | 'key' | 'key+passphrase'

export interface SshConnection {
  id: string
  name: string
  host: string
  port: number
  username: string
  authMethod: AuthMethod
  encryptedPassword?: string
  keyPath?: string
  encryptedPassphrase?: string
  isFavorite: boolean
  tags: string[]
  keepAliveInterval: number
  connectionTimeout: number
  createdAt: string
  updatedAt: string
  lastConnectedAt?: string
  remarks?: string
}

export interface SshConnectParams {
  connectionId?: string
  host: string
  port: number
  username: string
  authMethod: AuthMethod
  password?: string
  keyPath?: string
  passphrase?: string
  remarks?: string
  initialGroupId?: string
}

export interface SshSessionInfo {
  sessionId: string
  connectionId?: string
  host: string
  username: string
  status: 'connecting' | 'connected' | 'disconnected' | 'error'
  connectedAt?: string
  errorMessage?: string
}

export interface CommandGroup {
  id: string
  name: string
  type: 'common' | 'history' | 'post-connect'
  hostIds: string[]
  icon?: string
  sortOrder: number
}

export interface Command {
  id: string
  groupId: string
  name: string
  type: 'single' | 'macro'
  command?: string
  steps?: MacroStep[]
  usesTemplateVars: boolean
  hotkey?: string
  sortOrder: number
  executionDelayMs?: number
  createdAt: string
}

export interface MacroStep {
  command: string
  delayAfterMs: number
  continueOnError: boolean
}

export interface ConnectionHistoryEntry {
  id: string
  connectionId: string
  connectedAt: string
  disconnectedAt?: string
  disconnectReason?: 'user' | 'timeout' | 'error' | 'app-close'
  errorMessage?: string
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'high-contrast'
  terminal: {
    fontFamily: string
    fontSize: number
    lineHeight: number
    cursorStyle: 'block' | 'underline' | 'bar'
    cursorBlink: boolean
    scrollback: number
  }
  security: {
    autoLockMinutes: number
    defaultConnectionTimeout: number
    defaultKeepAlive: number
  }
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  terminal: {
    fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace",
    fontSize: 14,
    lineHeight: 1.2,
    cursorStyle: 'block',
    cursorBlink: true,
    scrollback: 5000
  },
  security: {
    autoLockMinutes: 0,
    defaultConnectionTimeout: 30,
    defaultKeepAlive: 60
  }
}
