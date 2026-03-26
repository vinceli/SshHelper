import React from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { useCommandStore } from '../../stores/commandStore'
import { CommandGroup, Command } from '../../../../shared/models'

interface CommandSidebarProps {
  hostId?: string
  initialGroupId?: string
  onExecute: (command: string) => void
}

export function CommandSidebar({ hostId, initialGroupId, onExecute }: CommandSidebarProps): React.ReactElement | null {
  const { groups, commands } = useCommandStore(useShallow(state => ({
    groups: state.groups,
    commands: state.commands
  })))
  const [searchQuery, setSearchQuery] = React.useState('')
  const [filterType, setFilterType] = React.useState<'default' | 'common' | 'history' | 'all'>('default')
  const { t } = useTranslation()

  const filteredGroups = groups.filter(g => {
    if (searchQuery && !g.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    switch (filterType) {
      case 'all':
        return true;
      case 'common':
        return g.type === 'common';
      case 'history':
        return g.type === 'history';
      case 'default':
      default:
        return (
          g.id === initialGroupId ||
          (hostId && g.hostIds.includes(hostId)) ||
          ((g.type === 'common' || g.type === 'history') && g.hostIds.length === 0)
        );
    }
  })

  const filterButtons = [
    { id: 'default', label: t('commandSidebar.filterDefault') },
    { id: 'common', label: t('commandSidebar.filterCommon') },
    { id: 'history', label: t('commandSidebar.filterHistory') },
    { id: 'all', label: t('commandSidebar.filterAll') }
  ]

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{
        width: '320px',
        flexShrink: 0,
        background: 'var(--bg-secondary)',
        borderLeft: '1px solid var(--border)',
        boxShadow: '-4px 0 20px rgba(0,0,0,0.2)',
        zIndex: 5
      }}
    >
      {/* Header with Search & Filters */}
      <div className="flex flex-col shadow-sm" style={{ padding: '16px', gap: '12px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
            {t('commandSidebar.title')}
          </span>
          <div className="text-[10px] opacity-40 font-bold" style={{ color: 'var(--text-muted)' }}>
            {filteredGroups.length} Groups
          </div>
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder={t('common.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent/30 transition-all"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid rgba(255,255,255,0.05)',
              padding: '9px 14px 9px 36px',
              color: 'var(--text-primary)'
            }}
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30 text-sm">🔍</span>
        </div>

        {/* Filter Buttons */}
        <div className="grid grid-cols-4" style={{
          gap: '3px',
          padding: '3px',
          background: 'var(--bg-secondary)',
          borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilterType(btn.id as any)}
              className={`text-[10px] font-bold rounded-lg transition-all cursor-pointer border-none ${filterType === btn.id ? 'bg-accent text-white shadow-lg' : 'hover:bg-white/5'}`}
              style={{
                padding: '7px 4px',
                color: filterType === btn.id ? '#fff' : 'var(--text-muted)',
                background: filterType === btn.id ? 'var(--accent)' : 'transparent'
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Group List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {filteredGroups.map(group => (
          <CommandGroupSection
            key={group.id}
            group={group}
            commands={commands.filter(c => c.groupId === group.id)}
            onExecute={onExecute}
          />
        ))}

        {filteredGroups.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 opacity-30 text-center" style={{ gap: '12px' }}>
            <span className="text-3xl">🔍</span>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>{t('common.noData')}</div>
          </div>
        )}
      </div>
    </div>
  )
}

function CommandGroupSection({
  group,
  commands,
  onExecute
}: {
  group: CommandGroup
  commands: Command[]
  onExecute: (cmd: string) => void
}) {
  const { t } = useTranslation()

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'common': return t('commands.typeCommon')
      case 'history': return t('commands.typeHistory')
      case 'post-connect': return t('commands.typePostConnect')
      default: return type
    }
  }

  return (
    <div className="flex flex-col" style={{ gap: '10px' }}>
      <div
        className="text-[10px] font-bold uppercase tracking-[0.25em]"
        style={{ color: 'var(--text-secondary)', opacity: 0.5, marginBottom: '4px' }}
      >
        {group.name} ({getTypeLabel(group.type)})
      </div>
      <div className="flex flex-col" style={{ gap: '6px' }}>
        {commands.map(cmd => (
          <button
            key={cmd.id}
            onClick={() => cmd.command && onExecute(cmd.command)}
            className="rounded-xl border transition-all cursor-pointer text-left w-full hover:brightness-110 active:scale-[0.98] shadow-sm group"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
              padding: '10px 16px'
            }}
            title={cmd.command}
          >
            <div className="text-sm font-bold truncate group-hover:text-accent transition-colors" style={{ marginBottom: '3px' }}>{cmd.name}</div>
            {cmd.command && (
              <div className="text-xs truncate opacity-40 font-mono tracking-tighter transition-opacity group-hover:opacity-60">
                {cmd.command}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
