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

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'common': return t('commands.typeCommon')
      case 'history': return t('commands.typeHistory')
      case 'post-connect': return t('commands.typePostConnect')
      default: return type
    }
  }

  const inputStyle = {
    background: 'var(--bg-secondary)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)',
    outline: 'none'
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-16">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

      <div className="relative w-full max-w-[85vw] h-[85vh] flex flex-col overflow-hidden"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border)',
          border: '1px solid var(--border)',
          borderRadius: '24px',
          boxShadow: '0 0 100px rgba(0,0,0,0.5)'
        }}>

        {/* Header */}
        <div className="flex items-center justify-between"
             style={{ padding: '20px 28px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {t('commands.manager')}
          </h2>
          <div className="flex items-center" style={{ gap: '12px' }}>
            <button
              onClick={() => setPasswordModal('export')}
              className="flex items-center cursor-pointer transition-all hover:bg-accent hover:text-white"
              style={{
                padding: '8px 20px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                border: '2px solid var(--accent)',
                background: 'transparent',
                color: 'var(--accent)',
                gap: '6px'
              }}
            >
              <span style={{ fontSize: '14px' }}>↑</span>
              {t('commands.export')}
            </button>
            <button
              onClick={() => setPasswordModal('import')}
              className="flex items-center cursor-pointer transition-all hover:bg-accent hover:text-white"
              style={{
                padding: '8px 20px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                border: '2px solid var(--accent)',
                background: 'transparent',
                color: 'var(--accent)',
                gap: '6px'
              }}
            >
              <span style={{ fontSize: '14px' }}>↓</span>
              {t('commands.import')}
            </button>
            <button onClick={onClose}
                    className="w-9 h-9 flex items-center justify-center hover:bg-white/10 rounded-xl cursor-pointer text-lg transition-colors"
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', marginLeft: '8px' }}>✕</button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Group List Sidebar */}
          <div className="w-[320px] flex flex-col" style={{ borderRight: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between"
                 style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)' }}>
              <span className="text-xs font-bold uppercase tracking-[0.15em]" style={{ color: 'var(--text-secondary)', opacity: 0.6 }}>
                {t('commands.groups')}
              </span>
              <button onClick={handleCreateGroup} className="text-sm font-bold cursor-pointer transition-colors hover:underline" style={{ color: 'var(--accent)', background: 'transparent', border: 'none' }}>
                + {t('common.add')}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar" style={{ paddingTop: '8px' }}>
              {groups.map(g => (
                <div key={g.id} className="relative group">
                  <button
                    onClick={() => setSelectedGroupId(g.id)}
                    className={`w-full text-left flex items-center transition-all border-none cursor-pointer ${selectedGroupId === g.id ? 'bg-accent/10' : 'hover:bg-white/5'}`}
                    style={{ padding: '14px 24px', gap: '12px' }}
                  >
                    <span style={{ fontSize: '16px', opacity: 0.6 }}>📁</span>
                    <div className="flex flex-col" style={{ gap: '2px' }}>
                      <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{g.name}</span>
                      <span className="text-[10px] font-medium tracking-wider" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
                        {getTypeLabel(g.type)}
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteGroup(g.id); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 opacity-0 group-hover:opacity-100 hover:bg-danger/10 rounded-lg transition-all cursor-pointer border-none bg-transparent"
                    style={{ color: 'var(--danger)' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Group Details / Commands */}
          <div className="flex-1 flex flex-col min-w-0" style={{ background: 'rgba(0,0,0,0.08)' }}>
            {selectedGroup ? (
              <>
                {/* Group Config */}
                <div className="flex flex-col"
                     style={{ padding: '20px 28px', gap: '20px', borderBottom: '1px solid var(--border)' }}>
                  <div className="flex" style={{ gap: '16px' }}>
                    <div className="flex-1">
                      <label className="block text-xs font-bold tracking-wider"
                             style={{ marginBottom: '8px', color: 'var(--text-secondary)', opacity: 0.6 }}>{t('commands.groupName')}</label>
                      <input
                        type="text"
                        value={selectedGroup.name}
                        onChange={e => handleUpdateGroup({ name: e.target.value })}
                        className="w-full border transition-all focus:ring-2 focus:ring-accent/30"
                        style={{ ...inputStyle, padding: '10px 16px', borderRadius: '10px', fontSize: '14px' }}
                      />
                    </div>
                    <div className="w-48">
                      <label className="block text-xs font-bold tracking-wider"
                             style={{ marginBottom: '8px', color: 'var(--text-secondary)', opacity: 0.6 }}>{t('common.type')}</label>
                      <select
                        value={selectedGroup.type}
                        onChange={e => handleUpdateGroup({ type: e.target.value as any })}
                        className="w-full border transition-all focus:ring-2 focus:ring-accent/30"
                        style={{ ...inputStyle, padding: '10px 16px', borderRadius: '10px', fontSize: '14px' }}
                      >
                        <option value="common">{t('commands.typeCommon')}</option>
                        <option value="history">{t('commands.typeHistory')}</option>
                        <option value="post-connect">{t('commands.typePostConnect')}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold tracking-wider"
                           style={{ marginBottom: '8px', color: 'var(--text-secondary)', opacity: 0.6 }}>{t('commands.assignedHosts')}</label>
                    <div className="flex flex-wrap border h-28 overflow-y-auto custom-scrollbar"
                         style={{ ...inputStyle, padding: '12px', gap: '8px', borderRadius: '12px' }}>
                      {savedConnections.map(conn => (
                        <label key={conn.id} className="flex items-center rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"
                               style={{ padding: '6px 12px', gap: '8px' }}>
                          <input
                            type="checkbox"
                            checked={selectedGroup.hostIds.includes(conn.id!)}
                            className="w-4 h-4 rounded"
                            style={{ accentColor: 'var(--accent)' }}
                            onChange={e => {
                              const newIds = e.target.checked
                                ? [...selectedGroup.hostIds, conn.id!]
                                : selectedGroup.hostIds.filter(id => id !== conn.id)
                              handleUpdateGroup({ hostIds: newIds })
                            }}
                          />
                          <span className="font-medium text-sm">{conn.remarks || conn.host}</span>
                        </label>
                      ))}
                      {savedConnections.length === 0 && (
                        <span className="text-xs opacity-40 italic flex items-center justify-center w-full">{t('commands.noHosts')}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Command List */}
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between"
                       style={{ padding: '16px 28px', borderBottom: '1px solid var(--border)' }}>
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)', opacity: 0.6 }}>
                      {t('commands.commands')}
                    </span>
                    <button onClick={handleAddCommand} className="text-sm font-bold cursor-pointer hover:underline transition-colors" style={{ color: 'var(--accent)', background: 'transparent', border: 'none' }}>
                      + {t('commands.addCommand')}
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col"
                       style={{ padding: '20px 28px', gap: '16px' }}>
                    {groupCommands.map(cmd => (
                      <div key={cmd.id} className="border flex flex-col transition-transform hover:scale-[1.005]"
                           style={{
                             background: 'var(--bg-surface)',
                             borderColor: 'var(--border)',
                             padding: '16px',
                             gap: '14px',
                             borderRadius: '14px'
                           }}>
                        <div className="flex items-center" style={{ gap: '12px' }}>
                          <div className="flex-1">
                            <input
                              type="text"
                              placeholder={t('commands.commandName')}
                              value={cmd.name}
                              onChange={e => handleUpdateCommand(cmd.id, { name: e.target.value })}
                              className="w-full bg-transparent border-none text-lg font-bold outline-none focus:ring-2 p-3 rounded-xl"
                              style={{ color: 'var(--text-primary)' }}
                            />
                          </div>
                          {selectedGroup.type === 'post-connect' && (
                            <div className="flex items-center" style={{ gap: '8px' }}>
                              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                                {t('commands.delay')}
                              </span>
                              <input
                                type="number"
                                value={cmd.executionDelayMs || 0}
                                onChange={e => handleUpdateCommand(cmd.id, { executionDelayMs: parseInt(e.target.value) || 0 })}
                                className="w-20 border text-sm text-right focus:ring-2 focus:ring-accent/30"
                                style={{ ...inputStyle, padding: '6px 10px', borderRadius: '8px' }}
                              />
                            </div>
                          )}
                          <button
                            onClick={() => handleUpdateCommand(cmd.id, { groupId: 'deleted' })}
                            className="w-9 h-9 flex items-center justify-center hover:bg-danger/10 rounded-xl transition-all cursor-pointer"
                            style={{ background: 'transparent', border: 'none', color: 'var(--danger)' }}
                          >
                            ✕
                          </button>
                        </div>
                        <textarea
                          placeholder="e.g. systemctl status nginx"
                          value={cmd.command}
                          onChange={e => handleUpdateCommand(cmd.id, { command: e.target.value })}
                          className="w-full h-24 border text-sm font-mono resize-none focus:ring-2 focus:ring-accent/30"
                          style={{ ...inputStyle, padding: '12px', borderRadius: '12px' }}
                        />
                      </div>
                    ))}
                    {groupCommands.length === 0 && (
                      <div className="flex-1 flex flex-col items-center justify-center opacity-30 italic text-sm" style={{ gap: '12px', color: 'var(--text-muted)' }}>
                        {t('commands.noCommands')}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center opacity-25" style={{ gap: '20px' }}>
                <div style={{ fontSize: '80px', lineHeight: 1 }}>⌨️</div>
                <p className="text-xl font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-muted)' }}>
                  {t('commands.selectGroup')}
                </p>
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
