import { SshSession } from './SshSession'
import { SshConnectParams } from '../../shared/models'

export class SshConnectionManager {
  private sessions: Map<string, SshSession> = new Map()

  async createSession(params: SshConnectParams): Promise<SshSession> {
    const session = new SshSession(params)

    session.on('close', () => {
      this.sessions.delete(session.sessionId)
    })

    this.sessions.set(session.sessionId, session)
    await session.connect()
    return session
  }

  getSession(sessionId: string): SshSession | undefined {
    return this.sessions.get(sessionId)
  }

  getAllSessions(): SshSession[] {
    return Array.from(this.sessions.values())
  }

  disconnectSession(sessionId: string): void {
    const session = this.sessions.get(sessionId)
    if (session) {
      session.disconnect()
      this.sessions.delete(sessionId)
    }
  }

  disconnectAll(): void {
    for (const session of this.sessions.values()) {
      session.disconnect()
    }
    this.sessions.clear()
  }
}
