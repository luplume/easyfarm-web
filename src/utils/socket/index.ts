export interface WebSocketOptions {
  url: string
  onMessage: (data: any) => void
  onOpen?: () => void
  onClose?: () => void
  onError?: (error: Event) => void
  pingInterval?: number
  heartbeatInterval?: number
  maxReconnectAttempts?: number
  reconnectInterval?: number
  connectionTimeout?: number
}

type TimerType =
  | 'pingTimer'
  | 'heartbeatTimer'
  | 'timeoutTimer'
  | 'reconnectTimer'
  | 'connectionTimer'

export default class WebSocketClient {
  private ws: WebSocket | null = null
  private url: string
  private onMessage: (data: any) => void
  private onOpen?: () => void
  private onClose?: () => void
  private onError?: (error: Event) => void

  private pingInterval: number
  private heartbeatInterval: number
  private maxReconnectAttempts: number
  private reconnectInterval: number
  private connectionTimeout: number

  private reconnectAttempts = 0
  private isConnected = false
  private isConnecting = false
  private stopReconnect = false
  private manuallyClosed = false

  private timers: Record<TimerType, ReturnType<typeof setTimeout> | null> = {
    pingTimer: null,
    heartbeatTimer: null,
    timeoutTimer: null,
    reconnectTimer: null,
    connectionTimer: null
  }

  constructor(options: WebSocketOptions) {
    this.url = options.url
    this.onMessage = options.onMessage
    this.onOpen = options.onOpen
    this.onClose = options.onClose
    this.onError = options.onError
    this.pingInterval = options.pingInterval || 30 * 1000
    this.heartbeatInterval = options.heartbeatInterval || 45 * 1000
    this.maxReconnectAttempts = options.maxReconnectAttempts || 10
    this.reconnectInterval = options.reconnectInterval || 5 * 1000
    this.connectionTimeout = options.connectionTimeout || 10 * 1000
  }

  connect(): void {
    if (this.isConnecting || this.ws?.readyState === WebSocket.OPEN) return

    this.isConnecting = true
    this.manuallyClosed = false

    try {
      this.ws = new WebSocket(this.url)

      this.setTimer(
        'connectionTimer',
        () => {
          if (this.ws?.readyState !== WebSocket.OPEN) {
            this.ws?.close(1000, 'Connection timeout')
            this.isConnecting = false
            this.tryReconnect()
          }
        },
        this.connectionTimeout
      )

      this.ws.onopen = () => {
        this.clearTimer('connectionTimer')
        this.isConnected = true
        this.isConnecting = false
        this.stopReconnect = false
        this.reconnectAttempts = 0
        this.startHeartbeat()
        this.startPing()
        this.onOpen?.()
      }

      this.ws.onmessage = (event: MessageEvent) => {
        this.resetHeartbeat()
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'PONG') return
          this.onMessage(data)
        } catch {
          this.onMessage(event.data)
        }
      }

      this.ws.onclose = (event: CloseEvent) => {
        this.isConnected = false
        this.isConnecting = false
        this.clearAllTimers()
        this.onClose?.()
        if (!this.manuallyClosed && event.code !== 1000) {
          this.tryReconnect()
        }
      }

      this.ws.onerror = (event: Event) => {
        this.isConnected = false
        this.isConnecting = false
        this.onError?.(event)
        if (!this.manuallyClosed) {
          this.tryReconnect()
        }
      }
    } catch (error) {
      this.isConnecting = false
      this.tryReconnect()
    }
  }

  disconnect(): void {
    this.manuallyClosed = true
    this.clearAllTimers()
    this.stopReconnect = true

    if (this.ws) {
      this.ws.close(1000, 'Normal close')
      this.ws = null
    }
    this.isConnected = false
  }

  send(data: any): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return
    try {
      this.ws.send(typeof data === 'string' ? data : JSON.stringify(data))
    } catch (error) {
      console.error('WebSocket send error:', error)
    }
  }

  get connected(): boolean {
    return this.isConnected
  }

  get statusText(): string {
    if (this.isConnecting) return 'connecting'
    if (this.isConnected) return 'connected'
    if (this.reconnectAttempts > 0 && !this.stopReconnect) return 'reconnecting'
    return 'disconnected'
  }

  private startPing(): void {
    this.clearTimer('pingTimer')
    this.setTimer(
      'pingTimer',
      () => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          this.send(JSON.stringify({ type: 'PING' }))
        }
        this.startPing()
      },
      this.pingInterval
    )
  }

  private startHeartbeat(): void {
    this.clearTimer('heartbeatTimer')
    this.clearTimer('timeoutTimer')

    this.setTimer(
      'heartbeatTimer',
      () => {
        if (this.ws?.readyState !== WebSocket.OPEN) {
          this.tryReconnect()
        }
        this.startHeartbeat()
      },
      this.heartbeatInterval
    )
  }

  private resetHeartbeat(): void {
    this.clearTimer('heartbeatTimer')
    this.clearTimer('timeoutTimer')
    this.startHeartbeat()
  }

  private tryReconnect(): void {
    if (this.stopReconnect || this.isConnecting || this.manuallyClosed) return

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error(`Max reconnect attempts (${this.maxReconnectAttempts}) reached`)
      return
    }

    this.reconnectAttempts++
    const delay =
      Math.min(
        this.reconnectInterval * Math.pow(1.5, this.reconnectAttempts - 1),
        this.reconnectInterval * 5
      ) +
      Math.random() * 1000

    this.setTimer(
      'reconnectTimer',
      () => {
        this.connect()
      },
      delay
    )
  }

  private setTimer(name: TimerType, fn: () => void, ms: number): void {
    this.clearTimer(name)
    this.timers[name] = setTimeout(fn, ms)
  }

  private clearTimer(name: TimerType): void {
    if (this.timers[name]) {
      clearTimeout(this.timers[name]!)
      this.timers[name] = null
    }
  }

  private clearAllTimers(): void {
    for (const name of Object.keys(this.timers) as TimerType[]) {
      this.clearTimer(name)
    }
  }
}
