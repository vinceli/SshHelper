import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Sidebar } from './Sidebar'
import { TabBar } from './TabBar'
import { TerminalPanel } from '../terminal/TerminalPanel'
import { ConnectionForm } from '../connections/ConnectionForm'
import { CommandManager } from '../terminal/CommandManager'
import { useShallow } from 'zustand/react/shallow'
import { useConnectionStore } from '../../stores/connectionStore'

export function AppShell(): React.ReactElement {
  const { t, i18n } = useTranslation()
  const [showConnectForm, setShowConnectForm] = useState(false)
  const [showCommandManager, setShowCommandManager] = useState(false)
  const { tabs, activeTabId } = useConnectionStore(useShallow(state => ({
    tabs: state.tabs,
    activeTabId: state.activeTabId
  })))
  const activeTab = tabs.find((t) => t.sessionId === activeTabId)

  React.useEffect(() => {
    window.electronAPI.app.setTitle(t('common.appTitle'))
  }, [i18n.language, t])

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Left Sidebar */}
      <Sidebar
        onNewConnection={() => setShowConnectForm(true)}
        onManageCommands={() => setShowCommandManager(true)}
      />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Tab Bar - only show when multiple tabs */}
        {tabs.length > 1 && <TabBar />}

        {/* Terminal or Welcome */}
        <div className="flex-1 relative">
          {activeTab ? (
            <TerminalPanel
              key={activeTab.sessionId}
              sessionId={activeTab.sessionId}
            />
          ) : (
            <WelcomeScreen onConnect={() => setShowConnectForm(true)} />
          )}
        </div>
      </div>

      {/* Connection Dialog */}
      {showConnectForm && (
        <ConnectionForm onClose={() => setShowConnectForm(false)} />
      )}

      {/* Command Manager Dialog */}
      {showCommandManager && (
        <CommandManager onClose={() => setShowCommandManager(false)} />
      )}
    </div>
  )
}

function WelcomeScreen({
  onConnect
}: {
  onConnect: () => void
}): React.ReactElement {
  const { t } = useTranslation()
  return (
    <div
      className="flex flex-col items-center justify-center h-full"
      style={{
        padding: '60px',
        gap: '36px',
        background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.04) 0%, transparent 65%)'
      }}
    >
      {/* Terminal Icon */}
      <div
        className="flex items-center justify-center rounded-2xl"
        style={{
          width: '72px',
          height: '72px',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.15)',
          fontSize: '32px',
          color: 'var(--accent)'
        }}
      >
        &gt;_
      </div>

      <div className="text-center flex flex-col" style={{ gap: '12px' }}>
        <h1
          className="font-black tracking-tight"
          style={{ color: 'var(--text-primary)', fontSize: '56px', lineHeight: '1.1' }}
        >
          {t('welcome.title')}
        </h1>
        <p className="text-lg font-medium" style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>
          {t('welcome.subtitle')}
        </p>
      </div>

      <button
        onClick={onConnect}
        className="font-bold text-white transition-all cursor-pointer hover:brightness-110 active:scale-[0.98]"
        style={{
          background: 'var(--accent)',
          padding: '14px 36px',
          borderRadius: '12px',
          fontSize: '15px',
          border: 'none',
          boxShadow: '0 4px 20px rgba(99,102,241,0.25)'
        }}
      >
        {t('welcome.newConnection')}
      </button>

      <div
        className="text-xs text-center leading-[2.2] font-bold uppercase tracking-[0.25em]"
        style={{ color: 'var(--text-muted)', marginTop: '12px', opacity: 0.2 }}
      >
        <p>{t('welcome.shortcutNew')}</p>
        <p>{t('welcome.shortcutTab')}</p>
      </div>
    </div>
  )
}
