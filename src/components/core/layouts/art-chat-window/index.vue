<!-- 系统聊天窗口 -->
<template>
  <div>
    <ElDrawer v-model="isDrawerVisible" :size="isMobile ? '100%' : '800px'" :with-header="false">
      <div class="chat-container h-full flex">
        <!-- 左侧会话列表 -->
        <div
          :class="[
            'session-list-wrapper border-r border-[var(--art-card-border)] transition-all',
            isMobile && !showChatWindow ? 'w-full' : '',
            isMobile && showChatWindow ? 'w-0 overflow-hidden' : '',
            !isMobile ? 'w-72' : ''
          ]"
        >
          <ArtSessionList
            :sessions="sessions"
            :current-session-id="currentSession?.id"
            @select="handleSelectSession"
          />
        </div>

        <!-- 右侧聊天窗口 -->
        <div
          :class="[
            'chat-window-wrapper flex-1 flex flex-col transition-all',
            isMobile && !showChatWindow ? 'w-0 overflow-hidden' : '',
            isMobile && showChatWindow ? 'w-full' : ''
          ]"
        >
          <template v-if="currentSession">
            <!-- 聊天头部 -->
            <div class="chat-header flex items-center justify-between px-4 border-b border-[var(--art-card-border)] h-16">
              <div class="flex items-center gap-3">
                <ElIcon
                  v-if="isMobile"
                  class="cursor-pointer text-lg"
                  @click="handleBackToList"
                >
                  <ArrowLeft />
                </ElIcon>
                <div class="font-medium text-base">{{ currentSession.name }}</div>
              </div>
              <ElIcon class="cursor-pointer text-lg" @click="closeChat">
                <Close />
              </ElIcon>
            </div>

            <!-- 聊天消息区域 -->
            <div
              class="chat-messages flex-1 overflow-y-auto p-4"
              ref="messageContainer"
            >
              <template v-for="(message, index) in currentMessages" :key="index">
                <div
                  :class="[
                    'mb-6 flex w-full items-start gap-2',
                    message.isMe ? 'flex-row-reverse' : 'flex-row'
                  ]"
                >
                  <ElAvatar :size="32" :src="message.avatar" class="shrink-0" />
                  <div
                    :class="['flex max-w-[70%] flex-col', message.isMe ? 'items-end' : 'items-start']"
                  >
                    <div
                      :class="[
                        'mb-1 flex gap-2 text-xs',
                        message.isMe ? 'flex-row-reverse' : 'flex-row'
                      ]"
                    >
                      <span class="font-medium">{{ message.sender }}</span>
                      <span class="text-g-600">{{ message.time }}</span>
                    </div>
                    <div
                      :class="[
                        'rounded-md px-3.5 py-2.5 text-sm leading-relaxed',
                        message.isMe
                          ? 'bg-theme/15 text-g-900'
                          : 'bg-g-100 dark:bg-g-800 text-g-900 dark:text-g-100'
                      ]"
                    >
                      {{ message.content }}
                    </div>
                  </div>
                </div>
              </template>
            </div>

            <!-- 聊天输入区域 -->
            <div class="chat-input p-4 border-t border-[var(--art-card-border)]">
              <ElInput
                v-model="messageText"
                type="textarea"
                :rows="3"
                placeholder="输入消息"
                resize="none"
                @keyup.enter.prevent="sendMessage"
              />
              <div class="flex items-center justify-between mt-3">
                <div class="flex items-center gap-4">
                  <ArtSvgIcon icon="ri:image-line" class="cursor-pointer text-g-600 text-lg hover:text-theme" />
                  <ArtSvgIcon icon="ri:emotion-happy-line" class="cursor-pointer text-g-600 text-lg hover:text-theme" />
                  <ArtSvgIcon icon="ri:attachment-line" class="cursor-pointer text-g-600 text-lg hover:text-theme" />
                </div>
                <ElButton type="primary" @click="sendMessage" v-ripple class="min-w-20">
                  发送
                </ElButton>
              </div>
            </div>
          </template>

          <!-- 未选择会话时的提示 -->
          <div
            v-else
            class="flex flex-col items-center justify-center h-full text-g-500"
          >
            <ElIcon :size="64" class="mb-4"><ChatDotRound /></ElIcon>
            <span class="text-base">选择一个会话开始聊天</span>
          </div>
        </div>
      </div>
    </ElDrawer>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft, Close, ChatDotRound } from '@element-plus/icons-vue'
  import { mittBus } from '@/utils/sys'
  import type { Session, ChatMessage } from '@/types/api/chat'
  import ArtSessionList from './ArtSessionList.vue'
  import meAvatar from '@/assets/images/avatar/avatar5.webp'
  import aiAvatar from '@/assets/images/avatar/avatar10.webp'
  import avatar1 from '@/assets/images/avatar/avatar1.webp'
  import avatar2 from '@/assets/images/avatar/avatar2.webp'
  import avatar3 from '@/assets/images/avatar/avatar3.webp'

  defineOptions({ name: 'ArtChatWindow' })

  const MOBILE_BREAKPOINT = 640
  const SCROLL_DELAY = 100

  const { width } = useWindowSize()
  const isMobile = computed(() => width.value < MOBILE_BREAKPOINT)

  const isDrawerVisible = ref(false)
  const messageText = ref('')
  const messageContainer = ref<HTMLElement | null>(null)
  const currentSession = ref<Session | null>(null)
  const showChatWindow = ref(false)

  const initializeSessions = (): Session[] => [
    {
      id: 1,
      name: 'Art Bot',
      avatar: aiAvatar,
      lastMessage: '不客气，有任何问题随时联系我。',
      lastMessageTime: '10:11',
      unreadCount: 0,
      isOnline: true,
      type: 'single'
    },
    {
      id: 2,
      name: '技术支持',
      avatar: avatar1,
      lastMessage: '您好，有什么可以帮助您的吗？',
      lastMessageTime: '09:30',
      unreadCount: 2,
      isOnline: true,
      type: 'single'
    },
    {
      id: 3,
      name: '产品经理',
      avatar: avatar2,
      lastMessage: '新功能已经上线了',
      lastMessageTime: '昨天',
      unreadCount: 0,
      isOnline: false,
      type: 'single'
    },
    {
      id: 4,
      name: '开发团队',
      avatar: avatar3,
      lastMessage: '代码已提交',
      lastMessageTime: '前天',
      unreadCount: 5,
      isOnline: true,
      type: 'group'
    }
  ]

  const sessions = ref<Session[]>(initializeSessions())

  const messagesMap = ref<Map<number | string, ChatMessage[]>>(new Map())

  const initializeMessages = (): void => {
    messagesMap.value.set(1, [
      {
        id: 1,
        sessionId: 1,
        sender: 'Art Bot',
        senderId: 'bot',
        content: '你好！我是你的AI助手，有什么我可以帮你的吗？',
        time: '10:00',
        isMe: false,
        avatar: aiAvatar,
        type: 'text'
      },
      {
        id: 2,
        sessionId: 1,
        sender: '我',
        senderId: 'me',
        content: '我想了解一下系统的使用方法。',
        time: '10:01',
        isMe: true,
        avatar: meAvatar,
        type: 'text'
      },
      {
        id: 3,
        sessionId: 1,
        sender: 'Art Bot',
        senderId: 'bot',
        content: '好的，我来为您介绍系统的主要功能。首先，您可以通过左侧菜单访问不同的功能模块...',
        time: '10:02',
        isMe: false,
        avatar: aiAvatar,
        type: 'text'
      },
      {
        id: 4,
        sessionId: 1,
        sender: '我',
        senderId: 'me',
        content: '听起来很不错，能具体讲讲数据分析部分吗？',
        time: '10:05',
        isMe: true,
        avatar: meAvatar,
        type: 'text'
      },
      {
        id: 5,
        sessionId: 1,
        sender: 'Art Bot',
        senderId: 'bot',
        content: '当然可以。数据分析模块可以帮助您实时监控关键指标，并生成详细的报表...',
        time: '10:06',
        isMe: false,
        avatar: aiAvatar,
        type: 'text'
      }
    ])

    messagesMap.value.set(2, [
      {
        id: 1,
        sessionId: 2,
        sender: '技术支持',
        senderId: 'support',
        content: '您好，欢迎联系技术支持！',
        time: '09:25',
        isMe: false,
        avatar: avatar1,
        type: 'text'
      },
      {
        id: 2,
        sessionId: 2,
        sender: '技术支持',
        senderId: 'support',
        content: '您好，有什么可以帮助您的吗？',
        time: '09:30',
        isMe: false,
        avatar: avatar1,
        type: 'text'
      }
    ])

    messagesMap.value.set(3, [
      {
        id: 1,
        sessionId: 3,
        sender: '产品经理',
        senderId: 'pm',
        content: '新功能已经上线了，请查看',
        time: '昨天',
        isMe: false,
        avatar: avatar2,
        type: 'text'
      }
    ])

    messagesMap.value.set(4, [
      {
        id: 1,
        sessionId: 4,
        sender: '开发团队',
        senderId: 'team',
        content: '代码已提交，请review',
        time: '前天',
        isMe: false,
        avatar: avatar3,
        type: 'text'
      }
    ])
  }

  initializeMessages()

  const currentMessages = computed<ChatMessage[]>(() => {
    if (!currentSession.value) return []
    return messagesMap.value.get(currentSession.value.id) || []
  })

  const formatCurrentTime = (): string => {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const scrollToBottom = (): void => {
    nextTick(() => {
      setTimeout(() => {
        if (messageContainer.value) {
          messageContainer.value.scrollTop = messageContainer.value.scrollHeight
        }
      }, SCROLL_DELAY)
    })
  }

  const sendMessage = (): void => {
    const text = messageText.value.trim()
    if (!text || !currentSession.value) return

    const newMessage: ChatMessage = {
      id: Date.now(),
      sessionId: currentSession.value.id,
      sender: '我',
      senderId: 'me',
      content: text,
      time: formatCurrentTime(),
      isMe: true,
      avatar: meAvatar,
      type: 'text'
    }

    const messages = messagesMap.value.get(currentSession.value.id) || []
    messages.push(newMessage)
    messagesMap.value.set(currentSession.value.id, messages)

    const sessionIndex = sessions.value.findIndex((s) => s.id === currentSession.value!.id)
    if (sessionIndex !== -1) {
      sessions.value[sessionIndex].lastMessage = text
      sessions.value[sessionIndex].lastMessageTime = formatCurrentTime()
    }

    messageText.value = ''
    scrollToBottom()
  }

  const handleSelectSession = (session: Session): void => {
    currentSession.value = session

    const sessionIndex = sessions.value.findIndex((s) => s.id === session.id)
    if (sessionIndex !== -1) {
      sessions.value[sessionIndex].unreadCount = 0
    }

    if (isMobile.value) {
      showChatWindow.value = true
    }

    scrollToBottom()
  }

  const handleBackToList = (): void => {
    showChatWindow.value = false
  }

  const openChat = (): void => {
    isDrawerVisible.value = true
    if (!currentSession.value && sessions.value.length > 0) {
      currentSession.value = sessions.value[0]
    }
    scrollToBottom()
  }

  const closeChat = (): void => {
    isDrawerVisible.value = false
    showChatWindow.value = false
  }

  onMounted(() => {
    scrollToBottom()
    mittBus.on('openChat', openChat)
  })

  onUnmounted(() => {
    mittBus.off('openChat', openChat)
  })
</script>

<style lang="scss" scoped>
  .chat-container {
    .session-list-wrapper {
      background-color: var(--default-bg-color);
    }

    .chat-window-wrapper {
      background-color: var(--default-bg-color);
    }

    .chat-messages {
      &:empty {
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
</style>
