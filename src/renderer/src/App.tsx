import React, { useEffect } from 'react'
import { AppShell } from './components/layout/AppShell'
import { useConnectionStore } from './stores/connectionStore'
import { useCommandStore } from './stores/commandStore'
import { SshSessionInfo } from '../../shared/models'

function App(): JSX.Element {
  const updateSessionStatus = useConnectionStore((s) => s.updateSessionStatus)
  const fetchCommands = useCommandStore((s) => s.fetchCommands)
  const fetchSavedConnections = useConnectionStore((s) => s.fetchSavedConnections)

  useEffect(() => {
    fetchCommands()
    fetchSavedConnections()
    const unsubscribe = window.electronAPI.ssh.onStatus((info) => {
      updateSessionStatus(info as SshSessionInfo)
    })
    return unsubscribe
  }, [updateSessionStatus, fetchCommands, fetchSavedConnections])

  return <AppShell />
}

export default App
