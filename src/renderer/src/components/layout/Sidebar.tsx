import React from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { useConnectionStore } from '../../stores/connectionStore'

interface SidebarProps {
  onNewConnection: () => void
  onManageCommands: () => void
}

export function Sidebar({ onNewConnection, onManageCommands }: SidebarProps): React.ReactElement {
  const {
    tabs,
    activeTabId,
    setActiveTab,
    closeTab,
    savedConnections,
    connect,
    connecting
  } = useConnectionStore(useShallow(state => ({
    tabs: state.tabs,
    activeTabId: state.activeTabId,
    setActiveTab: state.setActiveTab,
    closeTab: state.closeTab,
    savedConnections: state.savedConnections,
    connect: state.connect,
    connecting: state.connecting,
  })))
  const { t, i18n } = useTranslation()

  const toggleLanguage = () => {
    const newLng = i18n.language === 'en' ? 'zh-TW' : 'en'
    i18n.changeLanguage(newLng)
  }

  // Extract last octet of IP as short ID
  const getShortId = (host: string): string => {
    const parts = host.split('.')
    return parts.length > 0 ? parts[parts.length - 1] : host
  }

  return (
    <div
      className="flex flex-col h-full"
      style={{
        width: '300px',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)'
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '18px 20px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}
      >
        <span className="font-bold text-lg uppercase tracking-[0.15em]" style={{ color: 'var(--text-primary)', opacity: 0.85 }}>
          {t('sidebar.connections')}
        </span>
        <button
          onClick={onNewConnection}
          className="w-8 h-8 flex items-center justify-center rounded-full text-lg cursor-pointer hover:brightness-125 transition-all"
          style={{ color: 'var(--accent)', background: 'rgba(99,102,241,0.15)', border: 'none' }}
          title={t('sidebar.newConnection')}
        >
          +
        </button>
      </div>

      {/* Main List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar" style={{ padding: '16px 0' }}>
        {tabs.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <div className="font-bold uppercase tracking-[0.25em]"
                 style={{ color: 'var(--text-secondary)', padding: '8px 20px', fontSize: '10px', opacity: 0.5 }}>
              {t('sidebar.activeSessions')}
            </div>
            {tabs.map((tab) => (
              <div key={tab.sessionId} className="group relative">
                <button
                  onClick={() => setActiveTab(tab.sessionId)}
                  className={`w-full text-left flex items-center border-none cursor-pointer transition-colors ${tab.sessionId === activeTabId ? 'bg-accent/15' : 'bg-transparent hover:bg-white/5'}`}
                  style={{
                    padding: '10px 20px',
                    gap: '10px',
                    color: 'var(--text-primary)'
                  }}
                >
                  <span className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{
                      background: tab.info.status === 'connected' ? 'var(--success)' : tab.info.status === 'connecting' ? 'var(--warning)' : 'var(--danger)'
                    }}
                  />
                  <span className="font-bold truncate" style={{ fontSize: '14px' }}>{tab.title}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    closeTab(tab.sessionId)
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-red-500 transition-all cursor-pointer border-none bg-transparent"
                  title={t('connection.disconnect')}
                >
                  ⏻
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Saved Connections */}
        <div className="font-bold uppercase tracking-[0.25em]"
             style={{ color: 'var(--text-secondary)', padding: '8px 20px', fontSize: '10px', opacity: 0.5 }}>
          {t('sidebar.savedConnections')}
        </div>
        {savedConnections.length === 0 ? (
          <div className="italic"
               style={{ color: 'var(--text-muted)', padding: '30px 20px', textAlign: 'center', fontSize: '13px', opacity: 0.5 }}>
            {t('sidebar.noSavedConnections')}
          </div>
        ) : (
          <div className="flex flex-col" style={{ gap: '2px', marginTop: '4px' }}>
            {savedConnections.map((conn) => (
              <button
                key={conn.id}
                onClick={() => connect({
                  connectionId: conn.id,
                  host: conn.host,
                  port: conn.port,
                  username: conn.username,
                  authMethod: conn.authMethod,
                  remarks: conn.remarks,
                  // @ts-ignore
                  password: conn.password,
                  // @ts-ignore
                  keyPath: conn.keyPath,
                  // @ts-ignore
                  passphrase: conn.passphrase
                })}
                disabled={connecting}
                className="w-full text-left flex items-center border-none hover:bg-[var(--bg-hover)] transition-all cursor-pointer group active:scale-[0.98]"
                style={{ background: 'transparent', color: 'var(--text-primary)', padding: '10px 20px', gap: '10px' }}
              >
                <span
                  className="flex-shrink-0 font-mono font-bold text-xs rounded-md flex items-center justify-center"
                  style={{
                    background: 'rgba(99,102,241,0.12)',
                    color: 'var(--accent)',
                    padding: '3px 8px',
                    minWidth: '32px'
                  }}
                >
                  {getShortId(conn.host)}
                </span>
                <span className="text-sm font-medium truncate group-hover:text-accent transition-colors" style={{ color: 'var(--text-primary)' }}>
                  {conn.username}@{conn.host}:{conn.port}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="flex flex-col"
        style={{ padding: '14px 20px', gap: '12px', background: 'var(--bg-surface)', borderTop: '1px solid var(--border)' }}
      >
        <div className="flex items-center" style={{ gap: '10px' }}>
          <button
            onClick={onManageCommands}
            className="flex-1 font-bold cursor-pointer border transition-all hover:brightness-110 active:scale-[0.98]"
            style={{
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
              padding: '9px',
              borderRadius: '10px',
              fontSize: '11px'
            }}
          >
            {t('sidebar.manageCommands')}
          </button>
          <button
            onClick={toggleLanguage}
            className="font-bold cursor-pointer border transition-all hover:bg-white/5 active:scale-[0.98]"
            style={{
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
              padding: '9px 12px',
              borderRadius: '10px',
              fontSize: '11px'
            }}
          >
            {i18n.language === 'en' ? 'TW' : 'EN'}
          </button>
        </div>

        <div className="flex items-center justify-between font-bold tracking-widest uppercase" style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
          <span className="opacity-60">{t('sidebar.activeSessionCount', { count: tabs.length })}</span>
          <span className="opacity-40">© 2026 HappyLife</span>
        </div>
      </div>
    </div>
  )
}
