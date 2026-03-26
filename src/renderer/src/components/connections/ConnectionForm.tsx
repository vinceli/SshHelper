import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useConnectionStore } from '../../stores/connectionStore'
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

  const [host, setHost] = useState('')
  const [port, setPort] = useState('22')
  const [username, setUsername] = useState('')
  const [authMethod, setAuthMethod] = useState<AuthMethod>('password')
  const [password, setPassword] = useState('')
  const [keyPath, setKeyPath] = useState('')
  const [passphrase, setPassphrase] = useState('')
  const [remarks, setRemarks] = useState('')
  const [shouldSave, setShouldSave] = useState(true)

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    clearError()

    const params: SshConnectParams = {
      host,
      port: parseInt(port, 10),
      username,
      authMethod,
      remarks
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
    background: 'var(--bg-secondary)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)'
  }

  const labelStyle = {
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: 600,
    marginBottom: '8px',
    opacity: 0.8
  } as const

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-all"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg flex flex-col overflow-hidden max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-surface)',
          borderRadius: '20px',
          padding: '28px',
          gap: '20px',
          border: '1px solid var(--border)',
          boxShadow: '0 0 80px rgba(99,102,241,0.06), 0 25px 50px rgba(0,0,0,0.5)'
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {t('connection.newConnection')}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors cursor-pointer border-none text-lg"
            style={{ color: 'var(--text-secondary)', background: 'transparent' }}
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto custom-scrollbar"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            scrollbarWidth: 'thin',
            paddingRight: '4px'
          }}
        >
          {/* Host & Port */}
          <div className="flex" style={{ gap: '12px' }}>
            <div className="flex-1">
              <label className="block" style={labelStyle}>
                {t('connection.host')}
              </label>
              <input
                type="text"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="192.168.1.1"
                required
                className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                style={{ ...inputStyle, padding: '11px 14px', borderRadius: '10px', fontSize: '14px' }}
              />
            </div>
            <div className="w-24">
              <label className="block" style={labelStyle}>
                {t('connection.port')}
              </label>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                style={{ ...inputStyle, padding: '11px 14px', borderRadius: '10px', fontSize: '14px' }}
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block" style={labelStyle}>
              {t('connection.username')}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="root"
              required
              className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
              style={{ ...inputStyle, padding: '11px 14px', borderRadius: '10px', fontSize: '14px' }}
            />
          </div>

          {/* Remarks */}
          <div>
            <label className="block" style={labelStyle}>
              {t('connection.remarks')}
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Production Server"
              className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
              style={{ ...inputStyle, padding: '11px 14px', borderRadius: '10px', fontSize: '14px' }}
            />
          </div>

          {/* Auth Method - Segmented Control */}
          <div>
            <label className="block" style={labelStyle}>
              {t('connection.authMethod')}
            </label>
            <div
              className="grid grid-cols-3"
              style={{
                background: 'var(--bg-secondary)',
                borderRadius: '10px',
                padding: '4px',
                gap: '4px'
              }}
            >
              {(['password', 'key', 'key+passphrase'] as AuthMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setAuthMethod(method)}
                  className="cursor-pointer transition-all"
                  style={{
                    background: authMethod === method ? 'var(--accent)' : 'transparent',
                    color: authMethod === method ? '#fff' : 'var(--text-secondary)',
                    border: 'none',
                    padding: '9px 8px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600
                  }}
                >
                  {method === 'password' ? t('connection.password') : method === 'key' ? t('connection.privateKey') : 'KEY+PASS'}
                </button>
              ))}
            </div>
          </div>

          {/* Auth Fields */}
          {authMethod === 'password' && (
            <div>
              <label className="block" style={labelStyle}>
                {t('connection.password')}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                style={{ ...inputStyle, padding: '11px 14px', borderRadius: '10px', fontSize: '14px' }}
              />
            </div>
          )}

          {(authMethod === 'key' || authMethod === 'key+passphrase') && (
            <div className="flex flex-col" style={{ gap: '18px' }}>
              <div>
                <label className="block" style={labelStyle}>
                  {t('connection.privateKeyPath')}
                </label>
                <input
                  type="text"
                  value={keyPath}
                  onChange={(e) => setKeyPath(e.target.value)}
                  placeholder="C:\Users\you\.ssh\id_rsa"
                  className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                  style={{ ...inputStyle, padding: '11px 14px', borderRadius: '10px', fontSize: '14px' }}
                />
              </div>
              {authMethod === 'key+passphrase' && (
                <div>
                  <label className="block" style={labelStyle}>
                    {t('connection.passphrase')}
                  </label>
                  <input
                    type="password"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    className="w-full border outline-none transition-all focus:ring-2 focus:ring-accent/30"
                    style={{ ...inputStyle, padding: '11px 14px', borderRadius: '10px', fontSize: '14px' }}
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
              className="cursor-pointer"
              style={{ accentColor: 'var(--accent)', width: '18px', height: '18px', borderRadius: '4px' }}
            />
            <label htmlFor="save-conn" className="cursor-pointer" style={{ color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500 }}>
              {t('connection.saveConnection')}
            </label>
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                color: 'var(--danger)',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: 500,
                border: '1px solid rgba(239, 68, 68, 0.2)'
              }}
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={connecting}
            className="w-full text-white transition-all cursor-pointer disabled:opacity-50 hover:brightness-110 active:scale-[0.98]"
            style={{
              background: 'var(--accent)',
              border: 'none',
              padding: '13px',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: 700,
              marginTop: '4px'
            }}
          >
            {connecting ? t('connection.connecting') : t('connection.connect')}
          </button>
        </form>
      </div>
    </div>
  )
}
