import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

interface PasswordModalProps {
  title: string
  description?: string
  onConfirm: (password: string) => void
  onCancel: () => void
}

export function PasswordModal({ title, description, onConfirm, onCancel }: PasswordModalProps): React.ReactElement {
  const { t } = useTranslation()
  const [password, setPassword] = useState('')

  const handleConfirm = () => {
    if (password.trim()) {
      onConfirm(password)
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[60]" style={{ padding: '40px' }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onCancel} />
      <div 
        className="relative w-full max-w-lg shadow-2xl border flex flex-col"
        style={{ 
            background: 'var(--bg-surface)', 
            borderColor: 'var(--border)',
            borderRadius: '24px',
            padding: '32px',
            gap: '24px'
        }}
      >
        <div className="flex flex-col text-center" style={{ gap: '8px' }}>
          <h3 className="text-2xl font-black" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>{title}</h3>
          {description && (
            <p className="text-sm opacity-50 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{description}</p>
          )}
        </div>

        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
          placeholder={t('passwordModal.placeholder')}
          className="w-full font-bold outline-none transition-all focus:ring-2 focus:ring-accent/20 border"
          style={{ 
            background: 'var(--bg-secondary)', 
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
            padding: '12px 20px',
            borderRadius: '12px',
            fontSize: '16px'
          }}
        />

        <div className="flex justify-stretch" style={{ gap: '12px' }}>
          <button
            onClick={onCancel}
            className="flex-1 font-bold cursor-pointer hover:bg-white/5 transition-all border active:scale-[0.98]"
            style={{ 
                color: 'var(--text-secondary)', 
                borderColor: 'var(--border)',
                background: 'transparent',
                padding: '12px',
                borderRadius: '12px',
                fontSize: '14px'
            }}
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleConfirm}
            disabled={!password.trim()}
            className="flex-1 font-bold text-white cursor-pointer disabled:opacity-30 shadow-lg transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ 
                background: 'var(--accent)', 
                border: 'none',
                padding: '12px',
                borderRadius: '12px',
                fontSize: '14px'
            }}
          >
            {t('common.confirm')}
          </button>
        </div>
      </div>
    </div>
  )
}
