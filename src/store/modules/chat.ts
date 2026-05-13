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
  getUnreadCount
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
      return true
    } catch (error) {
      console.error('发送消息失败:', error)
      return false
    } finally {
      sending.value = false
    }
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
    loadSessions,
    loadMessages,
    fetchLatestPageMessages,
    handleSendMessage,
    handleRecallMessage,
    selectSession,
    onNewMessage,
    onRecallMessage,
    updateTotalUnread,
    refreshUnreadCount,
    clearCurrentSession
  }
})
