import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useCommandStore } from '../../stores/commandStore'
import { useConnectionStore } from '../../stores/connectionStore'
import { CommandGroup, Command } from '../../../../shared/models'
import { v4 as uuidv4 } from 'uuid'
import { PasswordModal } from '../common/PasswordModal'

interface CommandManagerProps {
  onClose: () => void
}

export function CommandManager({ onClose }: CommandManagerProps): React.ReactElement {
  const { t } = useTranslation()
  const { groups, commands, fetchCommands, createGroup, updateGroup, deleteGroup, updateCommand } = useCommandStore()
  const { savedConnections, fetchSavedConnections } = useConnectionStore()
  
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [passwordModal, setPasswordModal] = useState<'export' | 'import' | null>(null)
  
  useEffect(() => {
    fetchCommands()
    fetchSavedConnections()
  }, [])

  const selectedGroup = groups.find(g => g.id === selectedGroupId)
  const groupCommands = commands.filter(c => c.groupId === selectedGroupId)

  const onPasswordConfirm = async (password: string) => {
    const mode = passwordModal
    setPasswordModal(null)
    
    if (mode === 'export') {
      const result = await window.electronAPI.config.export(password)
      if (result.success) {
        alert(t('commands.exportSuccess'))
      } else if (result.error !== 'Cancelled') {
        alert(t('commands.exportFailed', { error: result.error }))
      }
    } else if (mode === 'import') {
      const result = await window.electronAPI.config.import(password)
      if (result.success) {
        alert(t('commands.importSuccess'))
        await fetchCommands()
        await fetchSavedConnections()
      } else if (result.error !== 'Cancelled') {
        alert(t('commands.importFailed', { error: result.error }))
      }
    }
  }

  const handleCreateGroup = async () => {
    const newGroup: Partial<CommandGroup> = {
      name: 'New Group',
      type: 'common',
      hostIds: [],
      sortOrder: groups.length
    }
    await createGroup(newGroup)
  }

  const handleUpdateGroup = async (updates: Partial<CommandGroup>) => {
    if (!selectedGroup) return
    await updateGroup({ ...selectedGroup, ...updates })
  }

  const handleAddCommand = async () => {
    if (!selectedGroupId) return
    const newCmd: Command = {
      id: uuidv4(),
      groupId: selectedGroupId,
      name: 'New Command',
      type: 'single',
      command: '',
      sortOrder: groupCommands.length,
      usesTemplateVars: false,
      createdAt: new Date().toISOString()
    }
    await updateCommand(newCmd)
  }

  const handleUpdateCommand = async (cmdId: string, updates: Partial<Command>) => {
    const cmd = commands.find(c => c.id === cmdId)
    if (!cmd) return
    await updateCommand({ ...cmd, ...updates })
  }

  const handleDeleteGroup = async (id: string) => {
    if (confirm(t('common.confirm'))) {
        await deleteGroup(id)
        if (selectedGroupId === id) setSelectedGroupId(null)
    }
  }

  const panelStyle = {
    background: 'var(--bg-surface)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)'
  }

  const inputStyle = {
    background: 'var(--bg-secondary)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)',
    outline: 'none'
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-20">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-[85vw] h-[85vh] flex flex-col rounded-[32px] shadow-22xl border overflow-hidden" 
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
        
        {/* Header */}
        <div className="border-b flex items-center justify-between" 
             style={{ borderColor: 'var(--border)', padding: '20px 32px', background: 'var(--bg-surface)' }}>
          <div className="flex items-center" style={{ gap: '24px' }}>
            <h2 className="text-2xl font-bold tracking-tight">{t('commands.manager')}</h2>
            <div className="flex" style={{ gap: '12px' }}>
              <button 
                onClick={() => setPasswordModal('export')}
                className="font-bold border border-accent/40 text-accent hover:bg-accent hover:text-white transition-all cursor-pointer"
                style={{ padding: '10px 20px', borderRadius: '12px', fontSize: '13px' }}
              >
                {t('commands.export')}
              </button>
              <button 
                onClick={() => setPasswordModal('import')}
                className="font-bold border border-accent/40 text-accent hover:bg-accent hover:text-white transition-all cursor-pointer"
                style={{ padding: '10px 20px', borderRadius: '12px', fontSize: '13px' }}
              >
                {t('commands.import')}
              </button>
            </div>
          </div>
          <button onClick={onClose} 
                  className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-xl cursor-pointer text-xl transition-colors"
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)' }}>✕</button>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Group List Sidebar */}
          <div className="w-[400px] border-r flex flex-col" style={{ borderColor: 'var(--border)' }}>
            <div className="border-b flex items-center justify-between" 
                 style={{ borderColor: 'var(--border)', padding: '24px 40px' }}>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground" style={{ opacity: 0.6 }}>{t('commands.groups')}</span>
              <button onClick={handleCreateGroup} className="text-sm font-bold text-accent hover:underline cursor-pointer">+ {t('common.add')}</button>
            </div>
            <div className="flex-1 overflow-y-auto" style={{ paddingTop: '16px' }}>
              {groups.map(g => (
                <div key={g.id} className="relative group">
                    <button
                        onClick={() => setSelectedGroupId(g.id)}
                        className={`w-full text-left flex flex-col transition-all border-none cursor-pointer ${selectedGroupId === g.id ? 'bg-accent/10 border-r-4 border-accent' : 'hover:bg-white/5'}`}
                        style={{ padding: '20px 32px', gap: '8px' }}
                    >
                        <span className="text-lg font-bold">{g.name}</span>
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-40">
                            {g.type === 'common' ? '常用' : g.type === 'history' ? '歷史' : '連線後'}
                        </span>
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteGroup(g.id); }}
                        className="absolute right-6 top-1/2 -translate-y-1/2 p-3 text-danger opacity-0 group-hover:opacity-100 hover:bg-danger/10 rounded-xl transition-all"
                    >
                        ✕
                    </button>
                </div>
              ))}
            </div>
          </div>

          {/* Group Details / Commands */}
          <div className="flex-1 flex flex-col min-w-0 bg-black/10">
            {selectedGroup ? (
              <>
                {/* Group Config */}
                <div className="border-b flex flex-col" 
                     style={{ borderColor: 'var(--border)', padding: '24px 32px', gap: '24px' }}>
                  <div className="flex" style={{ gap: '20px' }}>
                    <div className="flex-1">
                      <label className="block text-xs uppercase font-bold text-muted-foreground tracking-[0.2em]" 
                             style={{ marginBottom: '16px', opacity: 0.6 }}>{t('commands.groupName')}</label>
                      <input 
                        type="text" 
                        value={selectedGroup.name} 
                        onChange={e => handleUpdateGroup({ name: e.target.value })}
                        className="w-full border transition-all focus:ring-4 focus:ring-accent/30"
                        style={{ ...inputStyle, padding: '12px 20px', borderRadius: '12px', fontSize: '15px' }}
                      />
                    </div>
                    <div className="w-64">
                      <label className="block text-xs uppercase font-bold text-muted-foreground tracking-[0.2em]" 
                             style={{ marginBottom: '8px', opacity: 0.6 }}>{t('common.type')}</label>
                      <select 
                        value={selectedGroup.type}
                        onChange={e => handleUpdateGroup({ type: e.target.value as any })}
                        className="w-full border transition-all focus:ring-4 focus:ring-accent/30"
                        style={{ ...inputStyle, padding: '12px 20px', borderRadius: '12px', fontSize: '15px' }}
                      >
                        <option value="common">Common</option>
                        <option value="history">History</option>
                        <option value="post-connect">Post-Connect</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em]" 
                           style={{ marginBottom: '16px', opacity: 0.6 }}>{t('commands.assignedHosts')}</label>
                    <div className="flex flex-wrap border h-32 overflow-y-auto" 
                         style={{ ...inputStyle, padding: '16px', gap: '8px', borderRadius: '16px' }}>
                      {savedConnections.map(conn => (
                        <label key={conn.id} className="flex items-center rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"
                               style={{ padding: '8px 16px', gap: '8px' }}>
                          <input 
                            type="checkbox"
                            checked={selectedGroup.hostIds.includes(conn.id!)}
                            className="w-5 h-5 rounded-lg"
                            style={{ accentColor: 'var(--accent)' }}
                            onChange={e => {
                              const newIds = e.target.checked 
                                ? [...selectedGroup.hostIds, conn.id!]
                                : selectedGroup.hostIds.filter(id => id !== conn.id)
                              handleUpdateGroup({ hostIds: newIds })
                            }}
                          />
                          <span className="font-bold text-sm">{conn.remarks || conn.host}</span>
                        </label>
                      ))}
                      {savedConnections.length === 0 && <span className="text-xs opacity-40 italic flex items-center justify-center w-full">{t('commands.noHosts')}</span>}
                    </div>
                  </div>
                </div>

                {/* Command List */}
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="border-b flex items-center justify-between" 
                       style={{ borderColor: 'var(--border)', padding: '32px 64px' }}>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground" style={{ opacity: 0.6 }}>{t('commands.commands')}</span>
                    <button onClick={handleAddCommand} className="text-sm font-bold text-accent hover:underline cursor-pointer">+ {t('commands.addCommand')}</button>
                  </div>
                  <div className="flex-1 overflow-y-auto flex flex-col" 
                       style={{ padding: '32px', gap: '24px' }}>
                    {groupCommands.map(cmd => (
                      <div key={cmd.id} className="border flex flex-col shadow-lg transition-transform hover:scale-[1.01]" 
                           style={{ ...panelStyle, padding: '20px', gap: '20px', borderRadius: '20px' }}>
                        <div className="flex items-center" style={{ gap: '20px' }}>
                          <div className="flex-1">
                            <input 
                              type="text"
                              placeholder={t('commands.commandName')}
                              value={cmd.name}
                              onChange={e => handleUpdateCommand(cmd.id, { name: e.target.value })}
                              className="w-full bg-transparent border-none text-2xl font-bold outline-none focus:ring-2 p-4 rounded-2xl"
                            />
                          </div>
                          {selectedGroup.type === 'post-connect' && (
                            <div className="flex items-center" style={{ gap: '16px' }}>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{t('commands.delay')}</span>
                                <input 
                                    type="number"
                                    value={cmd.executionDelayMs || 0}
                                    onChange={e => handleUpdateCommand(cmd.id, { executionDelayMs: parseInt(e.target.value) || 0 })}
                                    className="w-24 border text-sm text-right focus:ring-2 focus:ring-accent/30"
                                    style={{ ...inputStyle, padding: '8px 12px', borderRadius: '8px' }}
                                />
                            </div>
                          )}
                          <button 
                            onClick={() => handleUpdateCommand(cmd.id, { groupId: 'deleted' })} 
                            className="w-12 h-12 flex items-center justify-center text-danger hover:bg-danger/10 rounded-2xl transition-all"
                            style={{ background: 'transparent', border: 'none' }}
                          >
                            ✕
                          </button>
                        </div>
                        <textarea 
                          placeholder="e.g. systemctl status nginx"
                          value={cmd.command}
                          onChange={e => handleUpdateCommand(cmd.id, { command: e.target.value })}
                          className="w-full h-32 border text-sm font-mono resize-none focus:ring-4 focus:ring-accent/30"
                          style={{ ...inputStyle, padding: '16px', borderRadius: '16px' }}
                        />
                      </div>
                    ))}
                    {groupCommands.length === 0 && (
                      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-40 italic text-sm gap-6">
                         <span className="text-6xl">📝</span>
                        {t('commands.noCommands')}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-8 opacity-30">
                <span className="text-8xl">⌨️</span>
                <p className="text-2xl font-bold uppercase tracking-[0.3em]">{t('commands.selectGroup')}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {passwordModal && (
        <PasswordModal
          title={passwordModal === 'export' ? t('passwordModal.exportTitle') : t('passwordModal.importTitle')}
          description={passwordModal === 'export' ? t('passwordModal.exportDesc') : t('passwordModal.importDesc')}
          onConfirm={onPasswordConfirm}
          onCancel={() => setPasswordModal(null)}
        />
      )}
    </div>
  )
}
