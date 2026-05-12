<!-- 会话列表组件 -->
<template>
  <div class="session-list h-full flex flex-col bg-[var(--default-bg-color)]">
    <!-- 搜索框 -->
    <div class="search-box px-4 border-b border-[var(--art-card-border)] h-16 flex items-center">
      <ElInput
        v-model="searchKeyword"
        placeholder="搜索会话"
        clearable
        @input="handleSearch"
      >
        <template #prefix>
          <ElIcon><Search /></ElIcon>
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
          currentSessionId === session.id ? 'session-item-active' : 'hover:bg-[var(--art-main-bg-color)]'
        ]"
        @click="selectSession(session)"
      >
        <!-- 头像 -->
        <div class="relative shrink-0">
          <ElAvatar :size="40" :src="session.avatar" />
        </div>

        <!-- 会话信息 -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between mb-1">
            <span class="font-medium text-sm truncate">{{ session.name }}</span>
            <span class="text-xs text-g-500 shrink-0 ml-2">{{ session.lastMessageTime }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs text-g-600 truncate">{{ session.lastMessage }}</span>
            <ElBadge
              v-if="session.unreadCount > 0"
              :value="session.unreadCount"
              :max="99"
              class="shrink-0 ml-2"
            />
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div
        v-if="filteredSessions.length === 0"
        class="empty-state flex flex-col items-center justify-center h-full text-g-500"
      >
        <ElIcon :size="48" class="mb-4"><ChatDotRound /></ElIcon>
        <span class="text-sm">暂无会话</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Search, ChatDotRound } from '@element-plus/icons-vue'
  import type { Session } from '@/types/api/chat'

  defineOptions({ name: 'ArtSessionList' })

  interface Props {
    sessions: Session[]
    currentSessionId?: number | string | null
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    select: [session: Session]
  }>()

  const searchKeyword = ref('')
  const filteredSessions = ref<Session[]>([...props.sessions])

  const handleSearch = (): void => {
    const keyword = searchKeyword.value.trim().toLowerCase()
    if (!keyword) {
      filteredSessions.value = [...props.sessions]
      return
    }
    filteredSessions.value = props.sessions.filter((session) =>
      session.name.toLowerCase().includes(keyword)
    )
  }

  const selectSession = (session: Session): void => {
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
