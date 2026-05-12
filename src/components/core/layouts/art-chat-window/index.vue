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
            :loading="sessionLoading"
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
            <div
              class="chat-header flex items-center justify-between px-4 border-b border-[var(--art-card-border)] h-16"
            >
              <div class="flex items-center gap-3">
                <ElIcon v-if="isMobile" class="cursor-pointer text-lg" @click="handleBackToList">
                  <ArrowLeft />
                </ElIcon>
                <div class="font-medium text-base">{{ currentSession.targetName }}</div>
                <ElTag v-if="currentSession.targetType === 'ADMIN'" size="small" type="info"
                  >系统</ElTag
                >
              </div>
              <ElIcon class="cursor-pointer text-lg" @click="closeChat">
                <Close />
              </ElIcon>
            </div>

            <!-- 聊天消息区域 -->
            <div
              class="chat-messages flex-1 overflow-y-auto p-4"
              ref="messageContainer"
              @scroll="onMessageScroll"
            >
              <div v-if="messageHasMore" class="load-more-tip">
                <ElButton type="primary" link :loading="messageLoading" @click="loadMoreMessages">
                  加载更早消息
                </ElButton>
              </div>

              <template v-for="(message, index) in currentMessages" :key="message.id">
                <div v-if="shouldShowTime(index)" class="msg-time">
                  {{ formatMsgTime(message.createdTime) }}
                </div>

                <div
                  :class="[
                    'mb-4 flex w-full items-start gap-2',
                    message.isSelf ? 'flex-row-reverse' : 'flex-row'
                  ]"
                >
                  <ElAvatar :size="36" :src="getMsgAvatar(message)" class="shrink-0" />
                  <div
                    :class="[
                      'flex max-w-[70%] flex-col',
                      message.isSelf ? 'items-end' : 'items-start'
                    ]"
                  >
                    <div
                      :class="[
                        'mb-1 flex gap-2 text-xs',
                        message.isSelf ? 'flex-row-reverse' : 'flex-row'
                      ]"
                    >
                      <span class="font-medium">{{ message.senderName }}</span>
                      <span class="text-g-600">{{ formatTime(message.createdTime) }}</span>
                    </div>

                    <template v-if="message.status === 0">
                      <div class="msg-bubble recalled">
                        <span class="msg-text">消息已撤回</span>
                      </div>
                    </template>
                    <template v-else-if="message.msgType === 1">
                      <div
                        :class="['msg-bubble', message.isSelf ? 'right' : 'left']"
                        @contextmenu.prevent="(e: MouseEvent) => onMsgRightClick(e, message)"
                      >
                        <span class="msg-text">{{ message.content }}</span>
                      </div>
                    </template>
                    <template v-else-if="message.msgType === 2">
                      <ElImage
                        :src="getImageUrl(message.content)"
                        :preview-src-list="[getImageUrl(message.content)]"
                        fit="cover"
                        class="msg-image"
                        @contextmenu.prevent="(e: MouseEvent) => onMsgRightClick(e, message)"
                      />
                    </template>
                    <template v-else-if="message.msgType === 3">
                      <div class="card-msg card-msg-product">
                        <span class="card-msg-title">{{ getCardMsgTitle(message) }}</span>
                        <div class="card-msg-content card-msg-content-horizontal">
                          <ElImage
                            v-if="parseExtraData(message.extraData).image"
                            :src="getImageUrl(parseExtraData(message.extraData).image)"
                            class="card-msg-thumb"
                            fit="cover"
                          />
                          <div class="card-msg-detail">
                            <div class="card-msg-product-top">
                              <span class="card-msg-name">{{
                                parseExtraData(message.extraData).name || message.content
                              }}</span>
                              <span
                                v-if="parseExtraData(message.extraData).price"
                                class="card-msg-order-price"
                              >
                                ¥{{ parseExtraData(message.extraData).price }}
                              </span>
                            </div>
                            <span class="card-msg-product-unit">
                              {{ parseExtraData(message.extraData).unit || '件' }}×1
                            </span>
                          </div>
                        </div>
                      </div>
                    </template>
                    <template v-else-if="message.msgType === 4">
                      <div class="card-msg card-msg-order" @click="onCardClick(message)">
                        <div class="card-msg-header">
                          <span class="card-msg-order-no"
                            >订单号: {{ parseExtraData(message.extraData).orderNo || '' }}</span
                          >
                          <span
                            v-if="parseExtraData(message.extraData).createdTime"
                            class="card-msg-time"
                          >
                            {{ formatDateTime(parseExtraData(message.extraData).createdTime) }}
                          </span>
                        </div>
                        <div class="card-msg-content card-msg-content-horizontal">
                          <ElImage
                            :src="getOrderFirstImage(message)"
                            class="card-msg-thumb"
                            fit="cover"
                          />
                          <div class="card-msg-order-info">
                            <div class="card-msg-order-top">
                              <span class="card-msg-order-name">{{
                                getOrderFirstName(message)
                              }}</span>
                              <span class="card-msg-order-price"
                                >¥{{ parseExtraData(message.extraData).totalAmount }}</span
                              >
                            </div>
                            <div class="card-msg-order-count"
                              >共{{ getOrderTotalCount(message) }}件商品</div
                            >
                          </div>
                        </div>
                      </div>
                    </template>
                    <template v-else>
                      <div :class="['msg-bubble', message.isSelf ? 'right' : 'left']">
                        <span class="msg-text">{{ message.content }}</span>
                      </div>
                    </template>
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
                @keyup.enter.prevent="handleSendMessage"
              />
              <div class="flex items-center justify-between mt-3">
                <div class="flex items-center gap-3">
                  <ElUpload
                    :show-file-list="false"
                    :before-upload="beforeImageUpload"
                    accept="image/*"
                    class="inline-flex"
                  >
                    <ArtSvgIcon
                      icon="ri:image-line"
                      class="cursor-pointer text-g-600 text-lg hover:text-theme"
                    />
                  </ElUpload>
                  <ArtSvgIcon
                    icon="ri:emotion-happy-line"
                    class="cursor-pointer text-g-600 text-lg hover:text-theme"
                  />
                  <ElDivider direction="vertical" />
                  <ArtSvgIcon
                    icon="ri:shopping-bag-line"
                    class="cursor-pointer text-g-600 text-lg hover:text-theme"
                    @click="openProductPicker"
                  />
                  <ArtSvgIcon
                    icon="ri:file-list-3-line"
                    class="cursor-pointer text-g-600 text-lg hover:text-theme"
                    @click="openOrderPicker"
                  />
                </div>
                <ElButton
                  type="primary"
                  @click="handleSendMessage"
                  v-ripple
                  class="min-w-20"
                  :loading="sending"
                >
                  发送
                </ElButton>
              </div>
            </div>
          </template>

          <!-- 未选择会话时的提示 -->
          <div v-else class="flex flex-col items-center justify-center h-full text-g-500">
            <ElIcon :size="64" class="mb-4">
              <ChatDotRound />
            </ElIcon>
            <span class="text-base">选择一个会话开始聊天</span>
          </div>
        </div>
      </div>
    </ElDrawer>

    <!-- 右键菜单 -->
    <ElDropdown
      ref="contextMenuRef"
      trigger="contextmenu"
      :teleported="false"
      placement="bottom-start"
    >
      <div></div>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem @click="handleRecallMessage">撤回消息</ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>

    <!-- 商品选择对话框 -->
    <ElDialog
      v-model="showProductDialog"
      title="选择商品"
      width="600px"
      destroy-on-close
      append-to-body
    >
      <ElInput
        v-model="productSearchKeyword"
        placeholder="搜索商品"
        clearable
        class="mb-4"
        @input="searchProducts"
      />
      <ElTable
        :data="productList"
        v-loading="productLoading"
        height="400px"
        @row-click="selectProduct"
      >
        <ElTableColumn prop="productName" label="商品名称" min-width="150" />
        <ElTableColumn label="图片" width="80">
          <template #default="{ row }">
            <ElImage
              :src="getImageUrl(row.coverImage)"
              style="width: 50px; height: 50px"
              fit="cover"
            />
          </template>
        </ElTableColumn>
        <ElTableColumn prop="price" label="价格" width="100">
          <template #default="{ row }">¥{{ row.price }}/{{ row.unit || '件' }}</template>
        </ElTableColumn>
        <ElTableColumn prop="stock" label="库存" width="80" />
      </ElTable>
    </ElDialog>

    <!-- 订单选择对话框 -->
    <ElDialog
      v-model="showOrderDialog"
      title="选择订单"
      width="750px"
      destroy-on-close
      append-to-body
    >
      <ElInput
        v-model="orderSearchKeyword"
        placeholder="搜索订单号"
        clearable
        class="mb-4"
        @input="searchOrders"
      />
      <ElTable :data="orderList" v-loading="orderLoading" height="400px" @row-click="selectOrder">
        <ElTableColumn prop="orderNo" label="订单号" min-width="180" show-overflow-tooltip />
        <ElTableColumn label="商品" min-width="120">
          <template #default="{ row }">
            <span v-if="row.orderDetails && row.orderDetails.length > 0">
              {{ row.orderDetails[0].productName }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="金额" width="90">
          <template #default="{ row }">¥{{ row.totalAmount }}</template>
        </ElTableColumn>
        <ElTableColumn prop="status" label="状态" width="90">
          <template #default="{ row }">
            <ElTag :type="getOrderStatusType(row.status)">{{
              getOrderStatusText(row.status)
            }}</ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.createdTime) }}
          </template>
        </ElTableColumn>
      </ElTable>
    </ElDialog>

    <!-- 订单详情抽屉 -->
    <OrderDetailDrawer v-model="showOrderDetail" :order-id="currentOrderId" />
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft, Close, ChatDotRound } from '@element-plus/icons-vue'
  import type { UploadRawFile } from 'element-plus'
  import { mittBus } from '@/utils/sys'
  import { useUserStore } from '@/store/modules/user'
  import {
    getSessionList,
    getMessageList,
    sendMessage,
    markAsRead,
    recallMessage
  } from '@/api/chat'
  import { uploadImage } from '@/api/upload'
  import { fetchGetProductList } from '@/api/product'
  import { fetchGetOrderList } from '@/api/order'
  import type { SessionVO, MessageVO } from '@/types/api/chat'
  import ArtSessionList from './ArtSessionList.vue'
  import OrderDetailDrawer from '@/views/order/list/modules/order-detail-drawer.vue'
  import defaultAvatar from '@/assets/images/avatar/avatar.webp'

  defineOptions({ name: 'ArtChatWindow' })

  const MOBILE_BREAKPOINT = 640
  const SCROLL_DELAY = 100
  const POLL_INTERVAL = 5000
  const PAGE_SIZE = 50

  const { width } = useWindowSize()
  const isMobile = computed(() => width.value < MOBILE_BREAKPOINT)

  const userStore = useUserStore()

  const isDrawerVisible = ref(false)
  const messageText = ref('')
  const messageContainer = ref<HTMLElement | null>(null)
  const currentSession = ref<SessionVO | null>(null)
  const showChatWindow = ref(false)

  const sessions = ref<SessionVO[]>([])
  const sessionLoading = ref(false)
  const sessionCurrent = ref(1)
  const sessionHasMore = ref(true)

  const currentMessages = ref<MessageVO[]>([])
  const messageLoading = ref(false)
  const messageCurrent = ref(1)
  const messageHasMore = ref(false)
  const sending = ref(false)

  const pollTimer = ref<ReturnType<typeof setInterval> | null>(null)
  const contextMenuRef = ref()
  const selectedMessage = ref<MessageVO | null>(null)

  const showProductDialog = ref(false)
  const productSearchKeyword = ref('')
  const productList = ref<any[]>([])
  const productLoading = ref(false)

  const showOrderDialog = ref(false)
  const orderSearchKeyword = ref('')
  const orderList = ref<any[]>([])
  const orderLoading = ref(false)

  const showOrderDetail = ref(false)
  const currentOrderId = ref<number | undefined>(undefined)

  const currentIdentityType = computed(() => {
    const roles = userStore.info?.roles || []
    if (roles.includes('FARMER')) return 'FARMER'
    if (roles.includes('ADMIN') || roles.includes('SUPER')) return 'ADMIN'
    return 'FARMER'
  })

  const myAvatar = computed(() => {
    const avatar = userStore.info?.avatar
    return avatar ? getImageUrl(avatar) : defaultAvatar
  })

  function getImageUrl(url: string | undefined): string {
    if (!url) return defaultAvatar
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    if (url.startsWith('/')) return url
    return `/${url}`
  }

  function toRelativePath(url: string): string {
    if (!url) return ''
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url.replace(/^https?:\/\/[^/]+/, '')
    }
    return url
  }

  function formatTime(timeStr: string): string {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    return `${padZero(date.getHours())}:${padZero(date.getMinutes())}`
  }

  function formatMsgTime(timeStr: string): string {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const oneDay = 24 * 60 * 60 * 1000

    const time = `${padZero(date.getHours())}:${padZero(date.getMinutes())}`

    if (diff < oneDay && now.getDate() === date.getDate()) {
      return `今天 ${time}`
    } else if (diff < 2 * oneDay) {
      return `昨天 ${time}`
    } else {
      return `${date.getMonth() + 1}月${date.getDate()}日 ${time}`
    }
  }

  function padZero(n: number): string {
    return n < 10 ? `0${n}` : `${n}`
  }

  function shouldShowTime(index: number): boolean {
    if (index === 0) return true
    const current = new Date(currentMessages.value[index].createdTime).getTime()
    const prev = new Date(currentMessages.value[index - 1].createdTime).getTime()
    return current - prev > 5 * 60 * 1000
  }

  function getMsgAvatar(msg: MessageVO): string {
    if (msg.isSelf) {
      return myAvatar.value
    }
    return getImageUrl(msg.senderAvatar) || defaultAvatar
  }

  function parseExtraData(extraData: string): any {
    try {
      return JSON.parse(extraData || '{}')
    } catch {
      return {}
    }
  }

  function formatDateTime(timeStr: string): string {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())} ${padZero(date.getHours())}:${padZero(date.getMinutes())}`
  }

  function getCardMsgTitle(msg: MessageVO): string {
    return msg.isSelf ? '商品推荐' : '商品咨询'
  }

  function getOrderFirstImage(msg: MessageVO): string {
    const extra = parseExtraData(msg.extraData)
    if (extra.products && extra.products.length > 0 && extra.products[0].image) {
      return getImageUrl(extra.products[0].image)
    }
    if (extra.image) {
      return getImageUrl(extra.image)
    }
    return defaultAvatar
  }

  function getOrderFirstName(msg: MessageVO): string {
    const extra = parseExtraData(msg.extraData)
    if (extra.products && extra.products.length > 0) {
      return extra.products[0].name
    }
    return extra.name || msg.content
  }

  function getOrderTotalCount(msg: MessageVO): number {
    const extra = parseExtraData(msg.extraData)
    if (extra.products && extra.products.length > 0) {
      return extra.products.reduce((sum: number, p: any) => sum + (p.quantity || 1), 0)
    }
    return 1
  }

  function scrollToBottom(): void {
    nextTick(() => {
      setTimeout(() => {
        if (messageContainer.value) {
          messageContainer.value.scrollTop = messageContainer.value.scrollHeight
        }
      }, SCROLL_DELAY)
    })
  }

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

      updateUnreadCount()
    } catch (error) {
      console.error('加载会话列表失败:', error)
    } finally {
      sessionLoading.value = false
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
        const prevScrollHeight = messageContainer.value?.scrollHeight || 0
        const prevScrollTop = messageContainer.value?.scrollTop || 0

        const res = await getMessageList(
          currentSession.value.id,
          prevPage,
          PAGE_SIZE,
          currentIdentityType.value
        )
        currentMessages.value = [...res.records, ...currentMessages.value]
        messageCurrent.value = prevPage
        messageHasMore.value = prevPage > 1

        await nextTick()
        if (messageContainer.value) {
          messageContainer.value.scrollTop =
            messageContainer.value.scrollHeight - prevScrollHeight + prevScrollTop
        }
      }

      if (isRefresh) {
        scrollToBottom()
      }
    } catch (error: any) {
      console.error('加载消息失败:', error)
      ElMessage.error(error?.message || '加载消息失败')
    } finally {
      messageLoading.value = false
    }
  }

  function loadMoreMessages(): void {
    loadMessages(false)
  }

  function onMessageScroll(): void {
    if (messageContainer.value && messageHasMore.value && !messageLoading.value) {
      const { scrollTop } = messageContainer.value
      if (scrollTop < 50) {
        loadMessages(false)
      }
    }
  }

  async function handleSendMessage(): Promise<void> {
    const content = messageText.value.trim()
    if (!content || !currentSession.value || sending.value) return

    sending.value = true
    const tempText = content
    messageText.value = ''

    try {
      await sendMessage({
        receiverId: currentSession.value.targetId,
        receiverType: currentSession.value.targetType,
        content: tempText,
        msgType: 1,
        senderType: currentIdentityType.value
      })

      await pollNewMessages()
      scrollToBottom()
    } catch (error) {
      console.error('发送消息失败:', error)
      messageText.value = tempText
    } finally {
      sending.value = false
    }
  }

  async function beforeImageUpload(file: UploadRawFile): Promise<boolean> {
    if (!currentSession.value) return false

    const isImage = file.type.startsWith('image/')
    if (!isImage) {
      ElMessage.error('只能上传图片文件')
      return false
    }

    const isLt5M = file.size / 1024 / 1024 < 5
    if (!isLt5M) {
      ElMessage.error('图片大小不能超过 5MB')
      return false
    }

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', 'chat')
      const res = await uploadImage(formData)

      await sendMessage({
        receiverId: currentSession.value.targetId,
        receiverType: currentSession.value.targetType,
        content: res.url,
        msgType: 2,
        senderType: currentIdentityType.value
      })

      await pollNewMessages()
      scrollToBottom()
    } catch (error) {
      console.error('发送图片失败:', error)
      ElMessage.error('发送图片失败')
    }

    return false
  }

  function onMsgRightClick(e: MouseEvent, msg: MessageVO): void {
    if (!msg.isSelf || msg.status === 0) return
    const createdTime = new Date(msg.createdTime).getTime()
    const now = Date.now()
    if (now - createdTime > 2 * 60 * 1000) return

    selectedMessage.value = msg
    contextMenuRef.value?.handleOpen(e)
  }

  async function handleRecallMessage(): Promise<void> {
    if (!selectedMessage.value) return
    try {
      await recallMessage(selectedMessage.value.id, currentIdentityType.value)
      selectedMessage.value.status = 0
      ElMessage.success('消息已撤回')
    } catch (error: any) {
      ElMessage.error(error.message || '撤回失败')
    }
  }

  function onCardClick(msg: MessageVO): void {
    const extra = parseExtraData(msg.extraData)
    if (msg.msgType === 4 && extra.id) {
      openOrderDetail(extra.id)
    }
  }

  function openOrderDetail(orderId: number): void {
    currentOrderId.value = orderId
    showOrderDetail.value = true
  }

  function updateUnreadCount(): void {
    const totalUnread = sessions.value.reduce((sum, s) => sum + (s.unreadCount || 0), 0)
    mittBus.emit('chatUnreadCount', totalUnread)
  }

  async function pollNewMessages(): Promise<void> {
    if (messageLoading.value || !currentSession.value?.id) return

    try {
      const { records: newMessages } = await fetchLatestPageMessages(currentSession.value.id)
      const existingIds = new Set(currentMessages.value.map((m) => m.id))
      const added = newMessages.filter((m) => !existingIds.has(m.id))
      if (added.length > 0) {
        currentMessages.value = [...currentMessages.value, ...added]
        scrollToBottom()
        markAsRead(currentSession.value.id, currentIdentityType.value).catch(() => {})
      }
    } catch (error) {
      console.error('轮询消息失败:', error)
    }
  }

  function startPolling(): void {
    stopPolling()
    pollTimer.value = setInterval(() => {
      pollNewMessages()
    }, POLL_INTERVAL)
  }

  function stopPolling(): void {
    if (pollTimer.value) {
      clearInterval(pollTimer.value)
      pollTimer.value = null
    }
  }

  async function openProductPicker(): Promise<void> {
    if (!currentSession.value) {
      ElMessage.warning('请先选择一个会话')
      return
    }
    showProductDialog.value = true
    productSearchKeyword.value = ''
    await searchProducts()
  }

  async function searchProducts(): Promise<void> {
    productLoading.value = true
    try {
      const params: any = {
        current: 1,
        size: PAGE_SIZE,
        status: 1
      }
      if (currentIdentityType.value === 'FARMER') {
        params.currentRole = 'FARMER'
      }
      if (productSearchKeyword.value.trim()) {
        params.productName = productSearchKeyword.value.trim()
      }
      const res = await fetchGetProductList(params)
      productList.value = res.records || []
    } catch (error) {
      console.error('加载商品失败:', error)
      ElMessage.error('加载商品失败')
    } finally {
      productLoading.value = false
    }
  }

  async function selectProduct(product: any): Promise<void> {
    showProductDialog.value = false
    if (!currentSession.value) return

    try {
      await sendMessage({
        receiverId: currentSession.value.targetId,
        receiverType: currentSession.value.targetType,
        content: product.productName,
        msgType: 3,
        senderType: currentIdentityType.value,
        extraData: JSON.stringify({
          id: product.id,
          name: product.productName,
          price: product.price,
          unit: product.unit || '',
          image: toRelativePath(product.coverImage)
        })
      })
      await pollNewMessages()
      scrollToBottom()
    } catch (error) {
      console.error('发送商品失败:', error)
      ElMessage.error('发送商品失败')
    }
  }

  async function openOrderPicker(): Promise<void> {
    if (!currentSession.value) {
      ElMessage.warning('请先选择一个会话')
      return
    }
    showOrderDialog.value = true
    orderSearchKeyword.value = ''
    await searchOrders()
  }

  async function searchOrders(): Promise<void> {
    orderLoading.value = true
    try {
      const params: any = {
        current: 1,
        size: PAGE_SIZE
      }
      if (currentIdentityType.value === 'FARMER') {
        params.currentRole = 'FARMER'
      }
      if (orderSearchKeyword.value.trim()) {
        params.orderNo = orderSearchKeyword.value.trim()
      }
      if (currentSession.value?.targetType === 'CONSUMER') {
        params.consumerId = currentSession.value.targetId
      }
      const res = await fetchGetOrderList(params)
      orderList.value = res.records || []
    } catch (error) {
      console.error('加载订单失败:', error)
      ElMessage.error('加载订单失败')
    } finally {
      orderLoading.value = false
    }
  }

  async function selectOrder(order: any): Promise<void> {
    showOrderDialog.value = false
    if (!currentSession.value) return

    try {
      const products = (order.orderDetails || []).map((detail: any) => ({
        id: detail.productId,
        name: detail.productName,
        image: toRelativePath(detail.coverImage || ''),
        quantity: detail.quantity || 1,
        price: detail.price
      }))

      await sendMessage({
        receiverId: currentSession.value.targetId,
        receiverType: currentSession.value.targetType,
        content: order.orderNo,
        msgType: 4,
        senderType: currentIdentityType.value,
        extraData: JSON.stringify({
          id: order.id,
          orderNo: order.orderNo,
          totalAmount: order.totalAmount,
          createdTime: order.createdTime,
          products
        })
      })
      await pollNewMessages()
      scrollToBottom()
    } catch (error) {
      console.error('发送订单失败:', error)
      ElMessage.error('发送订单失败')
    }
  }

  const orderStatusMap: Record<
    number,
    { text: string; type: '' | 'success' | 'warning' | 'info' | 'danger' }
  > = {
    0: { text: '待付款', type: 'warning' },
    1: { text: '待发货', type: 'danger' },
    2: { text: '已发货', type: '' },
    3: { text: '已完成', type: 'success' },
    4: { text: '已取消', type: 'info' },
    5: { text: '已退款', type: 'info' }
  }

  function getOrderStatusText(status: number): string {
    return orderStatusMap[status]?.text || '未知'
  }

  function getOrderStatusType(status: number): '' | 'success' | 'warning' | 'info' | 'danger' {
    return orderStatusMap[status]?.type || 'info'
  }

  const handleSelectSession = async (session: SessionVO): Promise<void> => {
    currentSession.value = session
    currentMessages.value = []
    messageCurrent.value = 1
    messageHasMore.value = false

    await loadMessages(true)
    markAsRead(session.id, currentIdentityType.value).catch(() => {})

    const sessionIndex = sessions.value.findIndex((s) => s.id === session.id)
    if (sessionIndex !== -1) {
      sessions.value[sessionIndex].unreadCount = 0
      updateUnreadCount()
    }

    if (isMobile.value) {
      showChatWindow.value = true
    }

    scrollToBottom()
  }

  const handleBackToList = (): void => {
    showChatWindow.value = false
  }

  const openChat = async (): Promise<void> => {
    isDrawerVisible.value = true
    await loadSessions(true)
    if (!currentSession.value && sessions.value.length > 0) {
      await handleSelectSession(sessions.value[0])
    }
    startPolling()
    scrollToBottom()
  }

  const closeChat = (): void => {
    isDrawerVisible.value = false
    showChatWindow.value = false
    stopPolling()
  }

  onMounted(() => {
    scrollToBottom()
    mittBus.on('openChat', openChat)
  })

  onUnmounted(() => {
    mittBus.off('openChat', openChat)
    stopPolling()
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

  .load-more-tip {
    text-align: center;
    padding: 8px 0;
    margin-bottom: 8px;
  }

  .msg-time {
    text-align: center;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    margin: 16px 0;
  }

  .msg-bubble {
    padding: 10px 14px;
    font-size: 14px;
    line-height: 1.6;
    word-break: break-word;
    border-radius: 8px;

    &.left {
      background-color: var(--el-fill-color-light);
      color: var(--el-text-color-primary);
    }

    &.right {
      background-color: var(--el-color-primary-light-7);
      color: var(--el-text-color-primary);
    }

    &.recalled {
      background-color: transparent;
      font-style: italic;
      color: var(--el-text-color-secondary);
      font-size: 12px;
    }
  }

  .msg-text {
    display: block;
  }

  .msg-image {
    max-width: 200px;
    max-height: 200px;
    border-radius: 8px;
    cursor: pointer;
  }

  .card-msg {
    width: 240px;
    background: var(--el-bg-color);
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid var(--el-border-color-lighter);
    transition: all 0.2s;

    &.card-msg-product {
      cursor: default;
    }

    &.card-msg-order {
      width: 280px;
      cursor: pointer;

      &:hover {
        border-color: var(--el-color-primary-light-5);
      }
    }
  }

  .card-msg-title {
    display: block;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    padding: 8px 12px 6px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .card-msg-header {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-light);
  }

  .card-msg-content {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px 12px;

    &.card-msg-content-horizontal {
      flex-direction: row;
    }
  }

  .card-msg-order-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .card-msg-order-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
  }

  .card-msg-order-name {
    font-size: 13px;
    color: var(--el-text-color-primary);
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    flex: 1;
  }

  .card-msg-order-count {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: right;
  }

  .card-msg-order-price {
    font-size: 14px;
    color: var(--el-text-color-primary);
    font-weight: 600;
    flex-shrink: 0;
  }

  .card-msg-thumb {
    width: 50px;
    height: 50px;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .card-msg-detail {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .card-msg-name {
    font-size: 13px;
    color: var(--el-text-color-primary);
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .card-msg-product-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
  }

  .card-msg-product-unit {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .card-msg-order-no {
    font-size: 13px;
    font-weight: 500;
    color: var(--el-text-color-primary);
  }

  .card-msg-time {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  :deep(.el-badge__content) {
    padding: 0;
    min-width: var(--el-badge-size);
  }
</style>
