import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { useConnectionStore } from '../../stores/connectionStore'
import { useCommandStore } from '../../stores/commandStore'
import { CommandSidebar } from './CommandSidebar'
import '@xterm/xterm/css/xterm.css'

interface TerminalPanelProps {
  sessionId: string
}

export function TerminalPanel({ sessionId }: TerminalPanelProps): React.ReactElement {
  const termRef = useRef<HTMLDivElement>(null)
  const terminalRef = useRef<Terminal | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)

  const tab = useConnectionStore((state) =>
    state.tabs.find((t) => t.sessionId === sessionId)
  )
  const connection = tab?.info
  const initialGroupId = tab?.initialGroupId
  const { groups, commands } = useCommandStore()
  const executedPostConnectRef = useRef(false)

  const handleExecute = (command: string) => {
    window.electronAPI.ssh.sendData(sessionId, command + '\n')
  }

  useEffect(() => {
    if (connection?.status === 'connected' && connection.connectionId && !executedPostConnectRef.current) {
      executedPostConnectRef.current = true

      const hostId = connection.connectionId
      const postConnectGroups = groups.filter(g =>
        g.type === 'post-connect' && g.hostIds.includes(hostId)
      )
      const groupIds = new Set(postConnectGroups.map(g => g.id))
      const postConnectCommands = commands.filter(c => groupIds.has(c.groupId))

      postConnectCommands.sort((a, b) => {
        const groupA = groups.find(g => g.id === a.groupId)
        const groupB = groups.find(g => g.id === b.groupId)
        if (groupA?.sortOrder !== groupB?.sortOrder) {
          return (groupA?.sortOrder || 0) - (groupB?.sortOrder || 0)
        }
        return (a.sortOrder || 0) - (b.sortOrder || 0)
      })

      postConnectCommands.forEach(cmd => {
        if (cmd.command) {
          setTimeout(() => {
            handleExecute(cmd.command!)
          }, cmd.executionDelayMs || 0)
        } else if (cmd.type === 'macro' && cmd.steps) {
            let totalDelay = cmd.executionDelayMs || 0
            cmd.steps.forEach(step => {
                setTimeout(() => {
                    handleExecute(step.command)
                }, totalDelay)
                totalDelay += step.delayAfterMs || 0
            })
        }
      })
    } else if (connection?.status !== 'connected') {
      executedPostConnectRef.current = false
    }
  }, [connection?.status, connection?.connectionId, groups, commands, sessionId])

  useEffect(() => {
    if (!termRef.current) return

    const terminal = new Terminal({
      theme: {
        background: '#1a1b2e',
        foreground: '#e4e4ef',
        cursor: '#6366f1',
        cursorAccent: '#1a1b2e',
        selectionBackground: '#6366f166',
        black: '#1a1b2e',
        red: '#ef4444',
        green: '#22c55e',
        yellow: '#f59e0b',
        blue: '#3b82f6',
        magenta: '#a855f7',
        cyan: '#06b6d4',
        white: '#e4e4ef',
        brightBlack: '#6b6b80',
        brightRed: '#f87171',
        brightGreen: '#4ade80',
        brightYellow: '#fbbf24',
        brightBlue: '#60a5fa',
        brightMagenta: '#c084fc',
        brightCyan: '#22d3ee',
        brightWhite: '#ffffff'
      },
      fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace",
      fontSize: 14,
      lineHeight: 1.2,
      cursorStyle: 'block',
      cursorBlink: true,
      scrollback: 5000,
      allowProposedApi: true
    })

    const fitAddon = new FitAddon()
    terminal.loadAddon(fitAddon)

    terminal.open(termRef.current)
    fitAddon.fit()

    terminalRef.current = terminal
    fitAddonRef.current = fitAddon

    terminal.onData((data) => {
      window.electronAPI.ssh.sendData(sessionId, data)
    })

    const unsubData = window.electronAPI.ssh.onData(
      (sid: string, data: string | Uint8Array) => {
        if (sid === sessionId) {
          terminal.write(data)
        }
      }
    )

    terminal.onResize(({ cols, rows }) => {
      window.electronAPI.ssh.resize(sessionId, cols, rows)
    })

    const handleResize = (): void => {
      fitAddon.fit()
    }
    window.addEventListener('resize', handleResize)

    const resizeObserver = new ResizeObserver(() => {
      fitAddon.fit()
    })
    resizeObserver.observe(termRef.current)

    terminal.focus()

    return () => {
      window.removeEventListener('resize', handleResize)
      resizeObserver.disconnect()
      unsubData()
      terminal.dispose()
    }
  }, [sessionId])


  const [showSidebar, setShowSidebar] = React.useState(true)
  const { closeTab, setActiveTab } = useConnectionStore()
  const { t } = useTranslation()

  return (
    <div className="flex flex-col w-full h-full overflow-hidden bg-[#1a1b2e]">
      {/* Top Toolbar */}
      <div
        className="flex items-center justify-between px-5 py-2.5 z-30"
        style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="flex items-center" style={{ gap: '12px' }}>
          <button
            onClick={() => setActiveTab('')}
            className="flex items-center justify-center w-7 h-7 rounded-lg cursor-pointer transition-all hover:bg-white/10"
            style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '14px' }}
            title="Back"
          >
            ←
          </button>
          <span className="text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--text-primary)', opacity: 0.5 }}>
            {connection?.username}@{connection?.host}
          </span>
          <div className="h-4 w-[1px]" style={{ background: 'rgba(255,255,255,0.1)' }} />
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className={`flex items-center px-3 py-1.5 rounded-lg font-bold text-[10px] cursor-pointer transition-all ${showSidebar ? 'shadow-sm' : ''}`}
            style={{
              gap: '6px',
              background: showSidebar ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.05)',
              border: showSidebar ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(255,255,255,0.08)',
              color: showSidebar ? 'var(--accent)' : 'var(--text-secondary)'
            }}
          >
            <span style={{ fontSize: '12px' }}>📋</span>
            <span>{showSidebar ? t('terminal.hideCommands') : t('terminal.showCommands')}</span>
          </button>
        </div>

        <button
          onClick={() => closeTab(sessionId)}
          className="flex items-center px-3 py-1.5 rounded-lg font-bold text-[10px] cursor-pointer transition-colors"
          style={{
            gap: '6px',
            background: 'rgba(239,68,68,0.05)',
            border: '1px solid rgba(239,68,68,0.15)',
            color: 'var(--danger)'
          }}
        >
          <span style={{ fontSize: '12px' }}>⏻</span>
          <span>{t('connection.disconnect')}</span>
        </button>
      </div>

      <div className="flex-1 flex w-full overflow-hidden relative">
        <div
          ref={termRef}
          className="flex-1 h-full pl-5 pr-2 py-3"
          style={{ background: '#1a1b2e' }}
        />

        {showSidebar && (
          <CommandSidebar
            hostId={connection?.connectionId}
            initialGroupId={initialGroupId}
            onExecute={handleExecute}
          />
        )}
      </div>
    </div>
  )
}
