export const IpcChannels = {
  // SSH
  SSH_CONNECT: 'ssh:connect',
  SSH_DISCONNECT: 'ssh:disconnect',
  SSH_DATA_TO_TERMINAL: 'ssh:data:to-terminal',
  SSH_DATA_FROM_TERMINAL: 'ssh:data:from-terminal',
  SSH_RESIZE: 'ssh:resize',
  SSH_STATUS: 'ssh:status',

  // Connections CRUD
  CONN_LIST: 'db:conn:list',
  CONN_GET: 'db:conn:get',
  CONN_CREATE: 'db:conn:create',
  CONN_UPDATE: 'db:conn:update',
  CONN_DELETE: 'db:conn:delete',

  // Commands
  CMD_LIST: 'db:cmd:list',
  CMD_CREATE: 'db:cmd:create',
  CMD_UPDATE: 'db:cmd:update',
  CMD_DELETE: 'db:cmd:delete',
  CMD_EXECUTE: 'ssh:cmd:execute',

  // Security
  APP_UNLOCK: 'security:unlock',
  APP_LOCK: 'security:lock',

  // Config Export/Import
  CONFIG_EXPORT: 'config:export',
  CONFIG_IMPORT: 'config:import',

  // App
  APP_SET_TITLE: 'app:set-title'
} as const

export type IpcChannel = (typeof IpcChannels)[keyof typeof IpcChannels]
