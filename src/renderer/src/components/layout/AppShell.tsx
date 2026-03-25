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
        {/* Tab Bar */}
        {tabs.length > 0 && <TabBar />}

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
    <div className="flex flex-col items-center justify-center h-full" style={{ padding: '60px', gap: '40px' }}>
      <div className="text-center flex flex-col" style={{ gap: '16px' }}>
        <h1
          className="font-black tracking-tight"
          style={{ color: 'var(--text-primary)', fontSize: '64px', lineHeight: '1.1' }}
        >
          {t('welcome.title')}
        </h1>
        <p className="text-xl font-medium opacity-60" style={{ color: 'var(--text-secondary)' }}>
          {t('welcome.subtitle')}
        </p>
      </div>
      <button
        onClick={onConnect}
        className="font-bold text-white transition-all cursor-pointer shadow-xl hover:brightness-110 active:scale-[0.98]"
        style={{ 
          background: 'var(--accent)', 
          padding: '16px 40px', 
          borderRadius: '16px', 
          fontSize: '18px',
          border: 'none',
          letterSpacing: '0.05em'
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.transform = 'translateY(-2px)')
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.transform = 'translateY(0)')
        }
      >
        {t('welcome.newConnection')}
      </button>
      <div
        className="text-sm text-center leading-[2.5] font-bold uppercase tracking-[0.3em]"
        style={{ color: 'var(--text-muted)', marginTop: '20px', opacity: 0.3 }}
      >
        <p>{t('welcome.shortcutNew')}</p>
        <p>{t('welcome.shortcutTab')}</p>
      </div>
    </div>
  )
}
