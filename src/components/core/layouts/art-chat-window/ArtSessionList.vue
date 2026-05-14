<!-- 会话列表组件 -->
<template>
  <div class="session-list h-full flex flex-col bg-[var(--default-bg-color)]">
    <!-- 搜索框 -->
    <div class="search-box px-4 border-b border-[var(--art-card-border)] h-16 flex items-center">
      <ElInput v-model="searchKeyword" placeholder="搜索会话" clearable @input="handleSearch">
        <template #prefix>
          <ElIcon>
            <Search />
          </ElIcon>
        </template>
      </ElInput>
    </div>

    <!-- 会话列表 -->
    <div class="session-items flex-1 overflow-y-auto">
      <div
        v-for="session in filteredSessions"
        :key="session.id"
        :class="[
          'session-item relative flex items-center gap-2.5 px-3 py-2.5 cursor-pointer transition-all',
          currentSessionId === session.id
            ? 'session-item-active'
            : 'hover:bg-[var(--art-main-bg-color)]'
        ]"
        @click="selectSession(session)"
      >
        <!-- 头像 -->
        <div class="relative shrink-0">
          <ElAvatar :size="40" :src="getSessionAvatar(session)" />
        </div>

        <!-- 会话信息 -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between mb-1">
            <div class="flex items-center gap-2">
              <span class="font-medium text-sm truncate">{{ session.targetName }}</span>
              <ElTag v-if="session.targetType === 'ADMIN'" size="small" type="info">系统</ElTag>
            </div>
            <span class="text-xs text-g-500 shrink-0 ml-2">{{
              formatTime(session.lastMessageTime)
            }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs text-g-600 truncate">{{
              formatLastMessage(session.lastMessage, session.lastMessageType)
            }}</span>
            <ElBadge
              v-if="session.unreadCount > 0"
              :value="session.unreadCount"
              :max="99"
              class="shrink-0 ml-2"
            />
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="flex items-center justify-center py-8">
        <ElIcon class="is-loading" :size="24">
          <Loading />
        </ElIcon>
      </div>

      <!-- 空状态 -->
      <div
        v-if="!loading && filteredSessions.length === 0"
        class="empty-state flex flex-col items-center justify-center h-full text-g-500"
      >
        <ElIcon :size="48" class="mb-4">
          <ChatDotRound />
        </ElIcon>
        <span class="text-sm">暂无会话</span>
      </div>
    </div>

    <!-- AI客服入口 -->
    <div class="ai-service-entry border-t border-[var(--art-card-border)] p-3">
      <div
        class="flex items-center gap-2.5 px-2 py-2 rounded-lg cursor-pointer transition-all hover:bg-[var(--el-color-primary-light-9)]"
        @click="$emit('openAiService')"
      >
        <div
          class="w-10 h-10 rounded-full bg-[var(--el-color-primary-light-7)] flex items-center justify-center shrink-0"
        >
          <ArtSvgIcon icon="ri:robot-2-line" :size="20" color="var(--el-color-primary)" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-medium text-sm">AI智能客服</div>
          <div class="text-xs text-g-600 truncate">有问题？问AI客服</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Search, ChatDotRound, Loading } from '@element-plus/icons-vue'
  import type { SessionVO } from '@/types/api/chat'
  import defaultAvatar from '@/assets/images/avatar/avatar.webp'

  defineOptions({ name: 'ArtSessionList' })

  interface Props {
    sessions: SessionVO[]
    currentSessionId?: number | null
    loading?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    loading: false
  })
  const emit = defineEmits<{
    select: [session: SessionVO]
    openAiService: []
  }>()

  const searchKeyword = ref('')
  const filteredSessions = ref<SessionVO[]>([...props.sessions])

  function getSessionAvatar(session: SessionVO): string {
    if (session.targetType === 'AI_SYSTEM') {
      return '/service.png'
    }
    if (session.targetAvatar) {
      if (
        session.targetAvatar.startsWith('http://') ||
        session.targetAvatar.startsWith('https://')
      ) {
        return session.targetAvatar
      }
      if (session.targetAvatar.startsWith('/')) {
        return session.targetAvatar
      }
      return `/${session.targetAvatar}`
    }
    return defaultAvatar
  }

  function formatTime(timeStr: string): string {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const oneDay = 24 * 60 * 60 * 1000

    if (diff < oneDay && now.getDate() === date.getDate()) {
      return `${padZero(date.getHours())}:${padZero(date.getMinutes())}`
    } else if (diff < 2 * oneDay) {
      return '昨天'
    } else if (diff < 7 * oneDay) {
      const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      return days[date.getDay()]
    } else {
      return `${date.getMonth() + 1}月${date.getDate()}日`
    }
  }

  function padZero(n: number): string {
    return n < 10 ? `0${n}` : `${n}`
  }

  function formatLastMessage(message: string, msgType?: number): string {
    if (!message) return '暂无消息'

    switch (msgType) {
      case 2:
        return '[图片]'
      case 3:
        return '[商品]'
      case 4:
        return '[订单]'
      case 5:
        return '[AI客服回复]'
      default:
        return message
    }
  }

  const handleSearch = (): void => {
    const keyword = searchKeyword.value.trim().toLowerCase()
    if (!keyword) {
      filteredSessions.value = [...props.sessions]
      return
    }
    filteredSessions.value = props.sessions.filter((session) =>
      session.targetName.toLowerCase().includes(keyword)
    )
  }

  const selectSession = (session: SessionVO): void => {
    emit('select', session)
  }

  watch(
    () => props.sessions,
    (newSessions) => {
      filteredSessions.value = [...newSessions]
      handleSearch()
    },
    { deep: true }
  )
</script>

<style lang="scss" scoped>
  .session-list {
    .session-item {
      border-bottom: 1px solid var(--art-card-border);

      &:last-child {
        border-bottom: none;
      }
    }

    .session-item-active {
      background: linear-gradient(to left, var(--el-color-primary-light-9), transparent);
    }
  }
</style>
