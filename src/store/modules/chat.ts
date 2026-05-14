import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mittBus } from '@/utils/sys'
import { useUserStore } from './user'
import {
  getSessionList,
  getMessageList,
  sendMessage,
  markAsRead,
  recallMessage,
  getUnreadCount,
  getAiServiceSession,
  sendAiServiceMessage,
  transferToHuman
} from '@/api/chat'
import type { SessionVO, MessageVO, SendMessageReq } from '@/types/api/chat'

const PAGE_SIZE = 50

export const useChatStore = defineStore('chatStore', () => {
  const userStore = useUserStore()

  const sessions = ref<SessionVO[]>([])
  const sessionLoading = ref(false)
  const sessionCurrent = ref(1)
  const sessionHasMore = ref(true)

  const currentSession = ref<SessionVO | null>(null)
  const currentMessages = ref<MessageVO[]>([])
  const messageLoading = ref(false)
  const messageCurrent = ref(1)
  const messageHasMore = ref(false)
  const sending = ref(false)

  const totalUnread = ref(0)

  const aiServiceSession = ref<SessionVO | null>(null)
  const aiServiceMessages = ref<MessageVO[]>([])
  const aiServiceSending = ref(false)

  const currentIdentityType = computed(() => {
    const roles = userStore.info?.roles || []
    if (roles.includes('FARMER')) return 'FARMER'
    if (roles.includes('ADMIN') || roles.includes('SUPER')) return 'ADMIN'
    return 'FARMER'
  })

  async function loadSessions(isRefresh = false): Promise<void> {
    if (sessionLoading.value) return
    if (!isRefresh && !sessionHasMore.value) return

    sessionLoading.value = true
    try {
      if (isRefresh) {
        sessionCurrent.value = 1
        sessionHasMore.value = true
      }
      const res = await getSessionList({
        current: sessionCurrent.value,
        size: 20,
        currentIdentityType: currentIdentityType.value
      })
      if (isRefresh) {
        sessions.value = res.records
      } else {
        sessions.value = [...sessions.value, ...res.records]
      }
      sessionHasMore.value = sessionCurrent.value < res.pages
      sessionCurrent.value++
      updateTotalUnread()
    } catch (error) {
      console.error('加载会话列表失败:', error)
    } finally {
      sessionLoading.value = false
    }
  }

  async function loadMessages(isRefresh = false): Promise<void> {
    if (messageLoading.value || !currentSession.value?.id) return
    messageLoading.value = true

    try {
      if (isRefresh) {
        const { records, currentPage } = await fetchLatestPageMessages(currentSession.value.id)
        currentMessages.value = records
        messageCurrent.value = currentPage
        messageHasMore.value = currentPage > 1
      } else {
        const prevPage = messageCurrent.value - 1
        if (prevPage < 1) {
          messageHasMore.value = false
          return
        }
        const res = await getMessageList(
          currentSession.value.id,
          prevPage,
          PAGE_SIZE,
          currentIdentityType.value
        )
        currentMessages.value = [...res.records, ...currentMessages.value]
        messageCurrent.value = prevPage
        messageHasMore.value = prevPage > 1
      }
    } catch (error: any) {
      console.error('加载消息失败:', error)
    } finally {
      messageLoading.value = false
    }
  }

  async function fetchLatestPageMessages(sessionId: number): Promise<{
    records: MessageVO[]
    currentPage: number
    totalPages: number
  }> {
    const res = await getMessageList(sessionId, 1, PAGE_SIZE, currentIdentityType.value)
    const totalPages = Math.max(res.pages || Math.ceil((res.total || 0) / PAGE_SIZE), 1)

    if (totalPages <= 1) {
      return { records: res.records, currentPage: 1, totalPages: 1 }
    }

    const lastPageRes = await getMessageList(
      sessionId,
      totalPages,
      PAGE_SIZE,
      currentIdentityType.value
    )

    if (lastPageRes.records.length < PAGE_SIZE && totalPages > 1) {
      const prevPageRes = await getMessageList(
        sessionId,
        totalPages - 1,
        PAGE_SIZE,
        currentIdentityType.value
      )
      return {
        records: [...prevPageRes.records, ...lastPageRes.records],
        currentPage: totalPages - 1,
        totalPages
      }
    }

    return {
      records: lastPageRes.records,
      currentPage: totalPages,
      totalPages
    }
  }

  async function handleSendMessage(
    content: string,
    msgType: number = 1,
    extraData?: string
  ): Promise<boolean> {
    if (!currentSession.value || sending.value || !content.trim()) return false

    sending.value = true
    try {
      await sendMessage({
        receiverId: currentSession.value.targetId,
        receiverType: currentSession.value.targetType,
        content: content.trim(),
        msgType,
        extraData,
        senderType: currentIdentityType.value
      })

      if (currentSession.value.targetType === 'AI_SYSTEM') {
        pollAiReplyInChat(currentSession.value.id, Date.now())
      }

      return true
    } catch (error) {
      console.error('发送消息失败:', error)
      return false
    } finally {
      sending.value = false
    }
  }

  function pollAiReplyInChat(sessionId: number, afterTimestamp: number): void {
    let attempts = 0
    const maxAttempts = 15
    const interval = 2000

    const timer = setInterval(async () => {
      attempts++
      if (attempts > maxAttempts) {
        clearInterval(timer)
        return
      }

      try {
        const res = await getMessageList(sessionId, 1, 1, currentIdentityType.value)
        const latestMsg = res.records?.[0]
        if (latestMsg && latestMsg.senderType === 'AI_SYSTEM' && !latestMsg.isSelf) {
          const existingIds = new Set(currentMessages.value.map((m) => m.id))
          if (!existingIds.has(latestMsg.id)) {
            currentMessages.value = [...currentMessages.value, latestMsg]
          }
          clearInterval(timer)
        }
      } catch {
        // ignore polling errors
      }
    }, interval)
  }

  async function handleRecallMessage(messageId: number): Promise<boolean> {
    try {
      await recallMessage(messageId, currentIdentityType.value)
      const msg = currentMessages.value.find((m) => m.id === messageId)
      if (msg) msg.status = 0
      return true
    } catch (error: any) {
      console.error('撤回消息失败:', error)
      return false
    }
  }

  async function handleTransferToHuman(): Promise<boolean> {
    if (!currentSession.value?.id) return false
    try {
      await transferToHuman(currentSession.value.id, currentIdentityType.value)
      return true
    } catch (error: any) {
      console.error('转接人工失败:', error)
      return false
    }
  }

  async function selectSession(session: SessionVO): Promise<void> {
    currentSession.value = session
    currentMessages.value = []
    messageCurrent.value = 1
    messageHasMore.value = false

    await loadMessages(true)
    markAsRead(session.id, currentIdentityType.value).catch(() => {})

    const sessionIndex = sessions.value.findIndex((s) => s.id === session.id)
    if (sessionIndex !== -1) {
      sessions.value[sessionIndex].unreadCount = 0
      updateTotalUnread()
    }
  }

  function onNewMessage(message: MessageVO): void {
    const existingIds = new Set(currentMessages.value.map((m) => m.id))
    if (!existingIds.has(message.id) && currentSession.value?.id === message.sessionId) {
      currentMessages.value.push(message)
      markAsRead(message.sessionId, currentIdentityType.value).catch(() => {})

      const sessionIndex = sessions.value.findIndex((s) => s.id === message.sessionId)
      if (sessionIndex !== -1) {
        sessions.value[sessionIndex].lastMessage = message.content
        sessions.value[sessionIndex].lastMessageType = message.msgType
        sessions.value[sessionIndex].lastMessageTime = message.createdTime
        if (!message.isSelf) {
          sessions.value[sessionIndex].unreadCount =
            (sessions.value[sessionIndex].unreadCount || 0) + 1
        }
      }
    } else if (currentSession.value?.id !== message.sessionId) {
      const sessionIndex = sessions.value.findIndex((s) => s.id === message.sessionId)
      if (sessionIndex !== -1) {
        sessions.value[sessionIndex].lastMessage = message.content
        sessions.value[sessionIndex].lastMessageType = message.msgType
        sessions.value[sessionIndex].lastMessageTime = message.createdTime
        if (!message.isSelf) {
          sessions.value[sessionIndex].unreadCount =
            (sessions.value[sessionIndex].unreadCount || 0) + 1
        }
      }
    }

    updateTotalUnread()
  }

  function onRecallMessage(messageId: number, sessionId: number): void {
    if (currentSession.value?.id === sessionId) {
      const msg = currentMessages.value.find((m) => m.id === messageId)
      if (msg) msg.status = 0
    }
  }

  function updateTotalUnread(): void {
    totalUnread.value = sessions.value.reduce((sum, s) => sum + (s.unreadCount || 0), 0)
    mittBus.emit('chatUnreadCount', totalUnread.value)
  }

  async function refreshUnreadCount(): Promise<void> {
    try {
      const count = await getUnreadCount(currentIdentityType.value)
      totalUnread.value = count
      mittBus.emit('chatUnreadCount', count)
    } catch {
      // ignore
    }
  }

  function clearCurrentSession(): void {
    currentSession.value = null
    currentMessages.value = []
    messageCurrent.value = 1
    messageHasMore.value = false
  }

  function onAiReply(data: any): void {
    const aiMessage: MessageVO = {
      id: data.id || Date.now(),
      sessionId: data.sessionId,
      senderId: data.senderId || 0,
      senderType: data.senderType || 'AI_SYSTEM',
      senderName: data.senderName || 'AI客服',
      senderAvatar: '',
      receiverId: 0,
      receiverType: '',
      content: data.content,
      msgType: data.msgType || 5,
      extraData: '',
      status: data.status || 1,
      isSelf: false,
      createdTime: data.createdTime || new Date().toISOString()
    }

    if (aiServiceSession.value && data.sessionId === aiServiceSession.value.id) {
      const existingIds = new Set(aiServiceMessages.value.map((m) => m.id))
      if (!existingIds.has(aiMessage.id)) {
        aiServiceMessages.value = [...aiServiceMessages.value, aiMessage]
      }
    }
  }

  async function initAiServiceSession(): Promise<void> {
    try {
      const session = await getAiServiceSession(currentIdentityType.value)
      aiServiceSession.value = session
      if (session.id) {
        const res = await getMessageList(session.id, 1, 50, currentIdentityType.value)
        aiServiceMessages.value = res.records
      }
    } catch (error) {
      console.error('初始化AI客服会话失败:', error)
    }
  }

  async function handleSendAiServiceMessage(content: string): Promise<boolean> {
    if (aiServiceSending.value || !content.trim()) return false

    if (!aiServiceSession.value) {
      await initAiServiceSession()
    }

    const userMessage: MessageVO = {
      id: Date.now() - 1,
      sessionId: aiServiceSession.value!.id,
      senderId: 0,
      senderType: currentIdentityType.value,
      senderName: '我',
      senderAvatar: '',
      receiverId: 0,
      receiverType: 'AI_SYSTEM',
      content: content.trim(),
      msgType: 1,
      extraData: '',
      status: 1,
      isSelf: true,
      createdTime: new Date().toISOString()
    }
    aiServiceMessages.value = [...aiServiceMessages.value, userMessage]

    aiServiceSending.value = true
    try {
      await sendAiServiceMessage({
        content: content.trim(),
        sessionId: aiServiceSession.value?.id,
        currentIdentityType: currentIdentityType.value
      })

      pollAiReply(aiServiceSession.value!.id, userMessage.id)

      return true
    } catch (error) {
      console.error('发送AI客服消息失败:', error)
      return false
    } finally {
      aiServiceSending.value = false
    }
  }

  function pollAiReply(sessionId: number, afterMessageId: number): void {
    let attempts = 0
    const maxAttempts = 15
    const interval = 2000

    const timer = setInterval(async () => {
      attempts++
      if (attempts > maxAttempts) {
        clearInterval(timer)
        return
      }

      try {
        const res = await getMessageList(sessionId, 1, 1, currentIdentityType.value)
        const latestMsg = res.records?.[0]
        if (latestMsg && latestMsg.id > afterMessageId && latestMsg.senderType === 'AI_SYSTEM') {
          const existingIds = new Set(aiServiceMessages.value.map((m) => m.id))
          if (!existingIds.has(latestMsg.id)) {
            aiServiceMessages.value = [...aiServiceMessages.value, latestMsg]
          }
          clearInterval(timer)
        }
      } catch {
        // ignore polling errors
      }
    }, interval)
  }

  function clearAiServiceSession(): void {
    aiServiceSession.value = null
    aiServiceMessages.value = []
  }

  return {
    sessions,
    sessionLoading,
    sessionHasMore,
    currentSession,
    currentMessages,
    messageLoading,
    messageCurrent,
    messageHasMore,
    sending,
    totalUnread,
    currentIdentityType,
    aiServiceSession,
    aiServiceMessages,
    aiServiceSending,
    loadSessions,
    loadMessages,
    fetchLatestPageMessages,
    handleSendMessage,
    handleRecallMessage,
    handleTransferToHuman,
    selectSession,
    onNewMessage,
    onRecallMessage,
    updateTotalUnread,
    refreshUnreadCount,
    clearCurrentSession,
    onAiReply,
    initAiServiceSession,
    handleSendAiServiceMessage,
    clearAiServiceSession
  }
})
