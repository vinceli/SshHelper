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

  return (
    <div
      className="flex flex-col h-full border-r"
      style={{
        width: '300px',
        background: 'var(--bg-secondary)',
        borderColor: 'var(--border)'
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between border-b"
        style={{ borderColor: 'var(--border)', padding: '20px 24px', background: 'var(--bg-surface)' }}
      >
        <span className="font-bold text-xl uppercase tracking-[0.2em]" style={{ color: 'var(--text-primary)', opacity: 0.8 }}>
          {t('sidebar.connections')}
        </span>
        <button
          onClick={onNewConnection}
          className="w-8 h-8 flex items-center justify-center rounded-xl text-xl cursor-pointer hover:bg-white/10 transition-colors"
          style={{ color: 'var(--accent)', background: 'transparent', border: 'none' }}
          title={t('sidebar.newConnection')}
        >
          +
        </button>
      </div>

      {/* Main List */}
      <div className="flex-1 overflow-y-auto" style={{ padding: '24px 0' }}>
        {tabs.length > 0 && (
          <div style={{ marginBottom: '48px' }}>
            <div className="font-bold uppercase tracking-[0.3em] text-muted-foreground" 
                 style={{ color: 'var(--text-secondary)', padding: '12px 24px', fontSize: '10px', opacity: 0.5 }}>
              {t('sidebar.activeSessions')}
            </div>
            {tabs.map((tab) => (
              <div key={tab.sessionId} className="group relative">
                <button
                  onClick={() => setActiveTab(tab.sessionId)}
                  className={`w-full text-left flex items-center border-none cursor-pointer transition-colors ${tab.sessionId === activeTabId ? 'bg-accent/15 border-r-4 border-accent' : 'bg-transparent hover:bg-white/5'}`}
                  style={{
                    padding: '12px 24px',
                    gap: '12px',
                    color: 'var(--text-primary)'
                  }}
                >
                  <span className="w-4 h-4 rounded-full flex-shrink-0" 
                    style={{
                      background: tab.info.status === 'connected' ? 'var(--success)' : tab.info.status === 'connecting' ? 'var(--warning)' : 'var(--danger)',
                      boxShadow: `0 0 12px ${tab.info.status === 'connected' ? 'var(--success)' : tab.info.status === 'connecting' ? 'var(--warning)' : 'var(--danger)'}`
                    }}
                  />
                  <span className="text-lg font-bold truncate">{tab.title}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    closeTab(tab.sessionId)
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-red-500 transition-all cursor-pointer border-none bg-transparent"
                  title={t('connection.disconnect')}
                >
                  ⏻
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Saved Connections */}
        <div className="font-bold uppercase tracking-[0.3em] text-muted-foreground" 
             style={{ color: 'var(--text-secondary)', padding: '12px 24px', fontSize: '10px', opacity: 0.5 }}>
          {t('sidebar.savedConnections')}
        </div>
        {savedConnections.length === 0 ? (
          <div className="italic text-muted-foreground" 
               style={{ color: 'var(--text-muted)', padding: '40px', textAlign: 'center', fontSize: '13px', opacity: 0.5 }}>
            {t('sidebar.noSavedConnections')}
          </div>
        ) : (
          <div className="flex flex-col" style={{ gap: '8px', marginTop: '8px' }}>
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
                  // Pass credentials if they exist (runtime check)
                  // @ts-ignore
                  password: conn.password,
                  // @ts-ignore
                  keyPath: conn.keyPath,
                  // @ts-ignore
                  passphrase: conn.passphrase
                })}
                disabled={connecting}
                className="w-full text-left flex flex-col border-none hover:bg-[var(--bg-hover)] transition-all cursor-pointer group active:scale-[0.98]"
                style={{ background: 'transparent', color: 'var(--text-primary)', padding: '12px 24px', gap: '4px' }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-base font-bold truncate group-hover:text-accent transition-colors">
                    {conn.remarks || conn.name || conn.host}
                  </span>
                </div>
                <div className="text-[10px] font-medium tracking-wider opacity-40 group-hover:opacity-60 transition-opacity" style={{ color: 'var(--text-secondary)' }}>
                  {conn.username}@{conn.host}:{conn.port}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="border-t flex flex-col"
        style={{ borderColor: 'var(--border)', padding: '16px 24px', gap: '16px', background: 'var(--bg-surface)' }}
      >
        <div className="flex items-center" style={{ gap: '16px' }}>
            <button
            onClick={onManageCommands}
            className="flex-1 font-bold cursor-pointer border transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ 
                background: 'var(--bg-secondary)', 
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
                padding: '10px',
                borderRadius: '12px',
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
                    padding: '10px 14px',
                    borderRadius: '12px',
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
