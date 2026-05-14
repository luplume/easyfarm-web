import { ref, watch } from 'vue'
import WebSocketClient from '@/utils/socket'
import { useUserStore } from '@/store/modules/user'
import { useChatStore } from '@/store/modules/chat'
import type { MessageVO } from '@/types/api/chat'

export type WsConnectionStatus = 'connected' | 'connecting' | 'reconnecting' | 'disconnected'

interface WsIncomingMessage {
  type: string
  data: any
  timestamp: string
}

export function useChatWebSocket() {
  const userStore = useUserStore()
  const chatStore = useChatStore()

  const client = ref<WebSocketClient | null>(null)
  const connectionStatus = ref<WsConnectionStatus>('disconnected')

  function buildWsUrl(): string {
    const token = userStore.accessToken
    if (!token) return ''

    const wsUrl = import.meta.env.VITE_WS_URL

    if (wsUrl === '/') {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      return `${protocol}//${window.location.host}/ws/chat?token=${encodeURIComponent(token)}`
    }

    const url = new URL(wsUrl)
    url.protocol = url.protocol.replace('http', 'ws')
    url.pathname = '/ws/chat'
    url.searchParams.set('token', token)
    return url.toString()
  }

  function connect(): void {
    if (client.value?.connected) return

    const url = buildWsUrl()
    if (!url) {
      console.warn('WebSocket: 无法构建连接URL，用户未登录')
      return
    }

    if (client.value) {
      client.value.disconnect()
    }

    client.value = new WebSocketClient({
      url,
      onMessage: handleMessage,
      onOpen: () => {
        connectionStatus.value = 'connected'
        console.log('Chat WebSocket connected')
      },
      onClose: () => {
        connectionStatus.value = 'disconnected'
      },
      onError: () => {
        connectionStatus.value = 'disconnected'
      },
      pingInterval: 30 * 1000,
      heartbeatInterval: 45 * 1000,
      maxReconnectAttempts: 10,
      reconnectInterval: 5 * 1000,
      connectionTimeout: 10 * 1000
    })

    connectionStatus.value = 'connecting'
    client.value.connect()
  }

  function disconnect(): void {
    if (client.value) {
      client.value.disconnect()
      client.value = null
    }
    connectionStatus.value = 'disconnected'
  }

  function handleMessage(msg: WsIncomingMessage): void {
    switch (msg.type) {
      case 'NEW_MESSAGE':
        handleNewMessage(msg.data)
        break
      case 'RECALL':
        handleRecallMessage(msg.data)
        break
      case 'AI_REPLY':
        handleAiReply(msg.data)
        break
    }
  }

  function handleNewMessage(data: any): void {
    const currentSession = chatStore.currentSession
    const currentIdentityType = chatStore.currentIdentityType

    let isSelf = false
    if (currentSession && data.sessionId === currentSession.id) {
      const isSenderSameTypeAsMe = data.senderType === currentIdentityType
      const isSenderSameAsTarget =
        data.senderId === currentSession.targetId && data.senderType === currentSession.targetType
      isSelf = isSenderSameTypeAsMe && !isSenderSameAsTarget
    } else {
      isSelf = data.senderType === currentIdentityType
    }

    if (data.senderType === 'AI_SYSTEM') {
      isSelf = false
    }

    const message: MessageVO = {
      id: data.id,
      sessionId: data.sessionId,
      senderId: data.senderId,
      senderType: data.senderType,
      senderName: data.senderName,
      senderAvatar: data.senderAvatar || '',
      receiverId: data.receiverId,
      receiverType: data.receiverType,
      content: data.content,
      msgType: data.msgType,
      extraData: data.extraData || '',
      status: data.status ?? 1,
      isSelf,
      createdTime: data.createdTime
    }

    chatStore.onNewMessage(message)
  }

  function handleRecallMessage(data: any): void {
    chatStore.onRecallMessage(data.messageId, data.sessionId)
  }

  function handleAiReply(data: any): void {
    chatStore.onAiReply(data)
  }

  watch(
    () => userStore.isLogin,
    (isLogin) => {
      if (isLogin) {
        connect()
      } else {
        disconnect()
      }
    },
    { immediate: true }
  )

  return {
    connectionStatus,
    connect,
    disconnect
  }
}
