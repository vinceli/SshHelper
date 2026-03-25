import { Client, ClientChannel } from 'ssh2'
import { EventEmitter } from 'events'
import { v4 as uuidv4 } from 'uuid'
import { SshConnectParams, SshSessionInfo } from '../../shared/models'
import { readFileSync } from 'fs'

export class SshSession extends EventEmitter {
  readonly sessionId: string
  private client: Client
  private shell: ClientChannel | null = null
  private _status: SshSessionInfo['status'] = 'disconnected'
  private connectParams: SshConnectParams

  constructor(params: SshConnectParams) {
    super()
    this.sessionId = uuidv4()
    this.client = new Client()
    this.connectParams = params
  }

  get status(): SshSessionInfo['status'] {
    return this._status
  }

  get info(): SshSessionInfo {
    return {
      sessionId: this.sessionId,
      connectionId: this.connectParams.connectionId,
      host: this.connectParams.host,
      username: this.connectParams.username,
      status: this._status
    }
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this._status = 'connecting'
      this.emit('status', this.info)

      const config: Record<string, unknown> = {
        host: this.connectParams.host,
        port: this.connectParams.port,
        username: this.connectParams.username,
        readyTimeout: (this.connectParams as Record<string, unknown>).connectionTimeout
          ? Number((this.connectParams as Record<string, unknown>).connectionTimeout) * 1000
          : 30000,
        keepaliveInterval: 60000
      }

      if (
        this.connectParams.authMethod === 'password' &&
        this.connectParams.password
      ) {
        config.password = this.connectParams.password
      } else if (
        this.connectParams.authMethod === 'key' &&
        this.connectParams.keyPath
      ) {
        config.privateKey = readFileSync(this.connectParams.keyPath)
      } else if (
        this.connectParams.authMethod === 'key+passphrase' &&
        this.connectParams.keyPath
      ) {
        config.privateKey = readFileSync(this.connectParams.keyPath)
        config.passphrase = this.connectParams.passphrase
      }

      this.client.on('ready', () => {
        this._status = 'connected'
        this.emit('status', this.info)
        this.openShell()
          .then(() => resolve())
          .catch(reject)
      })

      this.client.on('error', (err) => {
        this._status = 'error'
        this.emit('status', { ...this.info, errorMessage: err.message })
        reject(err)
      })

      this.client.on('close', () => {
        this._status = 'disconnected'
        this.emit('status', this.info)
        this.emit('close')
      })

      this.client.connect(config as Parameters<Client['connect']>[0])
    })
  }

  private openShell(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client.shell(
        { term: 'xterm-256color', cols: 80, rows: 24 },
        (err, stream) => {
          if (err) return reject(err)
          this.shell = stream

          stream.on('data', (data: Buffer) => {
            this.emit('data', data)
          })

          stream.on('close', () => {
            this.emit('close')
          })

          resolve()
        }
      )
    })
  }

  write(data: string): void {
    if (this.shell) {
      this.shell.write(data)
    }
  }

  resize(cols: number, rows: number): void {
    if (this.shell) {
      this.shell.setWindow(rows, cols, 0, 0)
    }
  }

  disconnect(): void {
    if (this.shell) {
      this.shell.close()
      this.shell = null
    }
    this.client.end()
    this._status = 'disconnected'
    this.emit('status', this.info)
  }

  destroy(): void {
    if (this.shell) {
      this.shell.destroy()
      this.shell = null
    }
    this.client.destroy()
    this._status = 'disconnected'
  }
}
