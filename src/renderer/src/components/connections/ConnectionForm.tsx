import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useConnectionStore } from '../../stores/connectionStore'
import { useCommandStore } from '../../stores/commandStore'
import { AuthMethod, SshConnectParams } from '../../../../shared/models'

interface ConnectionFormProps {
  onClose: () => void
}

export function ConnectionForm({ onClose }: ConnectionFormProps): React.ReactElement {
  const { t } = useTranslation()
  const connect = useConnectionStore(state => state.connect)
  const connecting = useConnectionStore(state => state.connecting)
  const error = useConnectionStore(state => state.error)
  const clearError = useConnectionStore(state => state.clearError)
  const saveConnection = useConnectionStore(state => state.saveConnection)
  
  const groups = useCommandStore(state => state.groups)
  const [host, setHost] = useState('')
  const [port, setPort] = useState('22')
  const [username, setUsername] = useState('')
  const [authMethod, setAuthMethod] = useState<AuthMethod>('password')
  const [password, setPassword] = useState('')
  const [keyPath, setKeyPath] = useState('')
  const [passphrase, setPassphrase] = useState('')
  const [remarks, setRemarks] = useState('')
  const [shouldSave, setShouldSave] = useState(true)
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [showPicker, setShowPicker] = useState<'common' | 'history' | null>(null)

  const selectedGroup = useMemo(() => 
    groups.find(g => g.id === selectedGroupId),
    [groups, selectedGroupId]
  )

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    clearError()

    const params: SshConnectParams = {
      host,
      port: parseInt(port, 10),
      username,
      authMethod,
      remarks,
      initialGroupId: selectedGroupId || undefined
    }

    if (authMethod === 'password') {
      params.password = password
    } else {
      params.keyPath = keyPath
      if (authMethod === 'key+passphrase') {
        params.passphrase = passphrase
      }
    }

    if (shouldSave) {
      await saveConnection(params)
    }

    await connect(params)
    if (!useConnectionStore.getState().error) {
      onClose()
    }
  }

  const inputStyle = {
    background: 'var(--bg-surface)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)'
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-all" 
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl shadow-22xl border flex flex-col overflow-hidden max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
        style={{ 
            background: 'var(--bg-surface)', 
            borderColor: 'var(--border)',
            padding: '24px',
            borderRadius: '24px',
            gap: '16px'
        }}
      >
        <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {t('connection.newConnection')}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-full transition-colors cursor-pointer border-none text-xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            ✕
          </button>
        </div>

        <form 
          onSubmit={handleSubmit} 
          className="flex-1 overflow-y-auto pr-2 custom-scrollbar" 
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '20px',
            scrollbarWidth: 'thin',
            paddingRight: '8px'
          }}
        >
          {/* Host & Port */}
          <div className="flex" style={{ gap: '16px' }}>
            <div className="flex-1">
              <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '6px', opacity: 0.7 }}>
                {t('connection.host')}
              </label>
              <input
                type="text"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="192.168.1.1"
                required
                className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                style={{ ...inputStyle, padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}
              />
            </div>
            <div className="w-28">
              <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '6px', opacity: 0.7 }}>
                {t('connection.port')}
              </label>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                style={{ ...inputStyle, padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '6px', opacity: 0.7 }}>
              {t('connection.username')}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="root"
              required
              className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
              style={{ ...inputStyle, padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}
            />
          </div>

          {/* Remarks */}
          <div>
            <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '6px', opacity: 0.7 }}>
              {t('connection.remarks')}
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Production Server"
              className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
              style={{ ...inputStyle, padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}
            />
          </div>

          {/* Auth Method */}
          <div>
            <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '10px', opacity: 0.7 }}>
              {t('connection.authMethod')}
            </label>
            <div className="grid grid-cols-3" style={{ gap: '8px' }}>
              {(['password', 'key', 'key+passphrase'] as AuthMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setAuthMethod(method)}
                  className="font-bold uppercase tracking-widest cursor-pointer border transition-all"
                  style={{
                    background: authMethod === method ? 'var(--accent)' : 'var(--bg-surface)',
                    color: authMethod === method ? '#fff' : 'var(--text-secondary)',
                    borderColor: authMethod === method ? 'var(--accent)' : 'var(--border)',
                    padding: '10px',
                    borderRadius: '10px',
                    fontSize: '9px'
                  }}
                >
                  {method === 'password' ? t('connection.password') : method === 'key' ? t('connection.privateKey') : 'Key+Pass'}
                </button>
              ))}
            </div>
          </div>

          {/* Auth Fields */}
          {authMethod === 'password' && (
            <div>
              <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '6px', opacity: 0.7 }}>
                {t('connection.password')}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                style={{ ...inputStyle, padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}
              />
            </div>
          )}

          {(authMethod === 'key' || authMethod === 'key+passphrase') && (
            <div className="flex flex-col" style={{ gap: '20px' }}>
              <div>
                <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '6px', opacity: 0.7 }}>
                  {t('connection.privateKeyPath')}
                </label>
                <input
                  type="text"
                  value={keyPath}
                  onChange={(e) => setKeyPath(e.target.value)}
                  placeholder="C:\Users\you\.ssh\id_rsa"
                  className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                  style={{ ...inputStyle, padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}
                />
              </div>
              {authMethod === 'key+passphrase' && (
                <div>
                  <label className="block font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '6px', opacity: 0.7 }}>
                    {t('connection.passphrase')}
                  </label>
                  <input
                    type="password"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                    style={{ ...inputStyle, padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Save Toggle */}
          <div className="flex items-center" style={{ gap: '10px' }}>
            <input
              type="checkbox"
              id="save-conn"
              checked={shouldSave}
              onChange={(e) => setShouldSave(e.target.checked)}
              className="border transition-all cursor-pointer"
              style={{ accentColor: 'var(--accent)', width: '18px', height: '18px', borderRadius: '4px' }}
            />
            <label htmlFor="save-conn" className="font-medium cursor-pointer" style={{ color: 'var(--text-primary)', fontSize: '13px', opacity: 0.9 }}>
              {t('connection.saveConnection')}
            </label>
          </div>

          {/* Error */}
          {error && (
            <div
              className="font-medium"
              style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '12px 16px', borderRadius: '10px', fontSize: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={connecting}
            className="w-full font-black text-white shadow-xl transition-all cursor-pointer disabled:opacity-50 hover:brightness-110 active:scale-[0.98]"
            style={{ background: 'var(--accent)', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '14px', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.15em' }}
          >
            {connecting ? t('connection.connecting') : t('connection.connect')}
          </button>
        </form>
      </div>
    </div>
  )
}
