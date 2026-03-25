import React from 'react'
import { useTranslation } from 'react-i18next'
import { useConnectionStore } from '../../stores/connectionStore'

export function TabBar(): React.ReactElement {
  const { t } = useTranslation()
  const { tabs, activeTabId, setActiveTab, closeTab } = useConnectionStore()

  return (
    <div
      className="flex items-center border-b overflow-x-auto"
      style={{
        height: '48px',
        background: 'var(--bg-secondary)',
        borderColor: 'var(--border)',
        padding: '0 16px',
        gap: '6px'
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.sessionId === activeTabId
        return (
          <div
            key={tab.sessionId}
            className="flex items-center cursor-pointer select-none transition-all group/tab"
            style={{
              height: '32px',
              padding: '0 12px',
              gap: '8px',
              background: isActive ? 'var(--accent)' : 'var(--bg-surface)',
              border: isActive ? 'none' : '1px solid var(--border)',
              borderRadius: '8px',
              color: isActive ? '#fff' : 'var(--text-secondary)',
              minWidth: '120px',
              maxWidth: '240px',
              boxShadow: isActive ? '0 2px 8px rgba(99, 102, 241, 0.2)' : 'none'
            }}
            onClick={() => setActiveTab(tab.sessionId)}
          >
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{
                background:
                  tab.info.status === 'connected'
                    ? (isActive ? '#fff' : 'var(--success)')
                    : 'var(--danger)',
                opacity: isActive ? 1 : 0.8
              }}
            />
            <span className="truncate flex-1 font-bold text-sm">{tab.title}</span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                closeTab(tab.sessionId)
              }}
              className="w-5 h-5 flex items-center justify-center rounded-md text-[10px] cursor-pointer opacity-40 group-hover/tab:opacity-100 hover:bg-red-500/20 hover:text-red-500 transition-all border-none bg-transparent"
              style={{ color: isActive ? '#fff' : 'var(--text-secondary)' }}
              title={t('connection.disconnect')}
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}
