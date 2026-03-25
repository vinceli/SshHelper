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
  
  // Filter groups:
  const filteredGroups = groups.filter(g => {
    // Search query filter (always applies)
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
  
  return (
    <div 
      className="flex flex-col h-full border-l overflow-hidden"
      style={{ 
        width: '320px',
        flexShrink: 0,
        background: 'var(--bg-secondary)', 
        borderColor: 'var(--border)',
        boxShadow: '-4px 0 20px rgba(0,0,0,0.2)',
        zIndex: 5
      }}
    >
      {/* Header with Search & Filters */}
      <div className="flex flex-col border-b shadow-sm" style={{ padding: '20px', gap: '16px', borderColor: 'var(--border)', background: 'var(--bg-surface)' }}>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-accent">
            {t('sidebar.manageCommands')}
          </span>
          <div className="text-[10px] opacity-40 font-bold">
            {filteredGroups.length} Groups
          </div>
        </div>
        
        <div className="relative">
          <input 
            type="text"
            placeholder={t('common.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-secondary)] border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent/30 transition-all pl-10"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30 text-sm">🔍</span>
        </div>

        {/* Filter Buttons */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-[var(--bg-secondary)] rounded-xl border border-white/5">
          {[
            { id: 'default', label: '預設' },
            { id: 'common', label: '常用' },
            { id: 'history', label: '歷史' },
            { id: 'all', label: '全部' }
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilterType(btn.id as any)}
              className={`text-[10px] font-bold py-2 rounded-lg transition-all cursor-pointer border-none ${filterType === btn.id ? 'bg-accent text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5'}`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Group List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {filteredGroups.map(group => (
          <CommandGroupSection 
            key={group.id} 
            group={group} 
            commands={commands.filter(c => c.groupId === group.id)}
            onExecute={onExecute}
          />
        ))}

        {filteredGroups.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 opacity-30 text-center gap-4">
            <span className="text-4xl">🔍</span>
            <div className="text-xs font-bold uppercase tracking-widest">{t('common.noData')}</div>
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
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      <div 
        className="text-[10px] font-bold uppercase tracking-[0.3em]"
        style={{ color: 'var(--text-secondary)', opacity: 0.5, marginBottom: '8px' }}
      >
        {group.name} ({group.type === 'common' ? '常用' : group.type === 'history' ? '歷史' : '連線後'})
      </div>
      <div className="flex flex-col" style={{ gap: '8px' }}>
        {commands.map(cmd => (
          <button
            key={cmd.id}
            onClick={() => cmd.command && onExecute(cmd.command)}
            className="rounded-2xl border transition-all cursor-pointer text-left w-full hover:brightness-110 active:scale-[0.98] shadow-md group"
            style={{ 
              background: 'var(--bg-surface)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
              padding: '12px 20px'
            }}
            title={cmd.command}
          >
            <div className="text-base font-bold truncate group-hover:text-accent transition-colors" style={{ marginBottom: '4px' }}>{cmd.name}</div>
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
