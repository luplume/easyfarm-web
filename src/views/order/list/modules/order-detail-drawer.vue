<template>
  <ElDrawer
    v-model="visible"
    title=""
    size="1000px"
    class="order-detail-drawer"
    :show-close="false"
    @close="handleClose"
  >
    <template #header>
      <div class="drawer-header">
        <div class="header-left">
          <div class="title">订单详情</div>
          <div v-if="orderData" class="order-meta">
            <span class="order-no">
              {{ orderData.orderNo }}
              <ElTooltip content="复制订单号" placement="top">
                <ElIcon class="copy-icon" @click="copyOrderNo">
                  <DocumentCopy />
                </ElIcon>
              </ElTooltip>
            </span>
            <span class="order-time">{{ orderData.createdTime }}</span>
          </div>
        </div>
      </div>
    </template>

    <div v-if="loading" class="loading-container">
      <div class="loading-spinner">
        <ElIcon class="is-loading" :size="40">
          <Loading />
        </ElIcon>
      </div>
      <p class="loading-text">加载中...</p>
    </div>

    <template v-else-if="orderData">
      <div class="drawer-content">
        <div class="order-progress-section">
          <div class="progress-header">
            <span class="progress-title">订单状态：{{ progressTitle }}</span>
          </div>
          <ElSteps :active="progressActive" finish-status="success" class="order-steps">
            <ElStep title="买家下单" />
            <ElStep title="买家付款" />
            <ElStep title="发货" />
            <ElStep title="买家确认收货" />
            <ElStep title="交易成功" />
          </ElSteps>
        </div>

        <div class="section-title">订单信息</div>
        <div class="order-info-container">
          <div class="order-info-column">
            <div class="info-header">交易信息</div>
            <div class="info-item">
              <span class="info-label">订单编号：</span>
              <span class="info-value">{{ orderData.orderNo }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">下单时间：</span>
              <span class="info-value">{{ orderData.createdTime }}</span>
            </div>
            <div v-if="orderData.payTime" class="info-item">
              <span class="info-label">付款时间：</span>
              <span class="info-value">{{ orderData.payTime }}</span>
            </div>
            <div v-if="orderData.shipTime" class="info-item">
              <span class="info-label">发货时间：</span>
              <span class="info-value">{{ orderData.shipTime }}</span>
            </div>
            <div v-if="orderData.receiveTime" class="info-item">
              <span class="info-label">收货时间：</span>
              <span class="info-value">{{ orderData.receiveTime }}</span>
            </div>
          </div>

          <div class="order-info-column">
            <div class="info-header">买家信息</div>
            <div class="info-item">
              <span class="info-label">买家昵称：</span>
              <span class="info-value">{{ orderData.consumerNickname }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">联系电话：</span>
              <span class="info-value">
                {{
                  showConsumerPhone ? orderData.consumerPhone : maskPhone(orderData.consumerPhone)
                }}
                <ElIcon class="phone-toggle-icon" @click="showConsumerPhone = !showConsumerPhone">
                  <View v-if="!showConsumerPhone" />
                  <Hide v-else />
                </ElIcon>
              </span>
            </div>
          </div>

          <div class="order-info-column">
            <div class="info-header">收货信息</div>
            <div class="info-item">
              <span class="info-label">收货人：</span>
              <span class="info-value">{{ orderData.receiver }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">联系电话：</span>
              <span class="info-value">
                {{ showReceiverPhone ? orderData.phone : maskPhone(orderData.phone) }}
                <ElIcon class="phone-toggle-icon" @click="showReceiverPhone = !showReceiverPhone">
                  <View v-if="!showReceiverPhone" />
                  <Hide v-else />
                </ElIcon>
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">收货地址：</span>
              <span class="info-value">{{ orderData.fullAddress }}</span>
            </div>
          </div>
        </div>

        <div class="section-title">商品信息</div>
        <div class="product-info-container">
          <ElTable :data="orderData.orderDetails">
            <ElTableColumn label="商品" min-width="280">
              <template #default="{ row }">
                <div class="product-cell">
                  <img :src="row.coverImage" :alt="row.productName" class="product-image" />
                  <span class="product-name">{{ row.productName }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn label="单价" prop="unitPrice" width="120" align="center">
              <template #default="{ row }">
                <span class="price">¥{{ row.unitPrice.toFixed(2) }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="数量" prop="quantity" width="100" align="center" />
            <ElTableColumn label="小计" prop="totalPrice" width="120" align="center">
              <template #default="{ row }">
                <span class="price total-price">¥{{ row.totalPrice.toFixed(2) }}</span>
              </template>
            </ElTableColumn>
          </ElTable>
          <div class="order-summary">
            <div class="summary-item">
              <span class="summary-label">共 {{ orderData.totalQuantity }} 件商品</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">合计：</span>
              <span class="summary-value">¥{{ orderData.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { Loading, DocumentCopy, View, Hide } from '@element-plus/icons-vue'
  import { fetchGetOrderById } from '@/api/order'
  import { ElMessage, ElIcon } from 'element-plus'

  type OrderListItem = Api.Order.OrderListItem

  interface Props {
    modelValue: boolean
    orderId?: number
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void

    (e: 'refresh'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    orderId: undefined
  })

  const emit = defineEmits<Emits>()

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const loading = ref(false)
  const orderData = ref<OrderListItem | null>(null)
  const showConsumerPhone = ref(false)
  const showReceiverPhone = ref(false)

  /** 订单进度标题 */
  const progressTitle = computed(() => {
    if (!orderData.value) return ''
    const status = orderData.value.status
    const titleMap: Record<number, string> = {
      0: '买家已下单，等待买家付款',
      1: '买家已付款，等待商家发货',
      2: '商家已发货，等待买家确认收货',
      3: '交易成功',
      4: '订单已取消',
      5: '订单已退款'
    }
    return titleMap[status] || '未知状态'
  })

  /** 订单进度步骤激活状态 */
  const progressActive = computed(() => {
    if (!orderData.value) return 0
    const status = orderData.value.status
    if (status === 4 || status === 5) return 0
    const activeMap: Record<number, number> = {
      0: 1,
      1: 2,
      2: 3,
      3: 5
    }
    return activeMap[status] || 0
  })

  /** 手机号脱敏处理 */
  const maskPhone = (phone: string | undefined) => {
    if (!phone) return ''
    if (phone.length >= 7) {
      return phone.slice(0, 3) + '****' + phone.slice(-4)
    }
    return phone
  }

  /** 复制文本到剪贴板 */
  const copyText = async (text: string | undefined) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      ElMessage.success('复制成功')
    } catch {
      ElMessage.error('复制失败')
    }
  }

  /** 复制订单号 */
  const copyOrderNo = () => {
    copyText(orderData.value?.orderNo)
  }

  /** 加载订单详情数据 */
  const loadOrderDetail = async () => {
    if (!props.orderId) return
    loading.value = true
    try {
      const data = await fetchGetOrderById(props.orderId)
      orderData.value = data
    } catch (error) {
      console.error('加载订单详情失败:', error)
      orderData.value = null
    } finally {
      loading.value = false
    }
  }

  /** 监听弹窗显示状态，加载订单详情 */
  watch(
    () => props.modelValue,
    (val) => {
      if (val && props.orderId) {
        loadOrderDetail()
      }
    }
  )

  /** 关闭抽屉并重置状态 */
  const handleClose = () => {
    visible.value = false
    orderData.value = null
    showConsumerPhone.value = false
    showReceiverPhone.value = false
  }
</script>

<style scoped>
  .order-detail-drawer :deep(.el-drawer__header) {
    padding: 0;
    margin: 0;
  }

  .order-detail-drawer :deep(.el-drawer__body) {
    padding: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 16px;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .order-meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .order-no {
    font-size: 16px;
    color: var(--text-secondary);
    font-family: 'SF Mono', 'Monaco', 'Consolas', monospace;
    background: var(--bg-section);
    padding: 2px 8px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
  }

  .order-no .copy-icon {
    margin-left: 4px;
    font-size: 14px;
    color: var(--text-disabled);
    cursor: pointer;
    transition: color 0.2s;
  }

  .order-no .copy-icon:hover {
    color: var(--text-secondary);
  }

  .order-time {
    font-size: 14px;
    color: var(--text-secondary);
  }

  .loading-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 120px 20px;
    color: #bfbfbf;
    gap: 16px;
  }

  .loading-spinner {
    animation: pulse 1.5s infinite;
  }

  .loading-text {
    font-size: 13px;
  }

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  .drawer-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow-y: auto;
    padding-bottom: 20px;
  }

  .order-progress-section {
    background: var(--bg-section);
    border-radius: 8px;
    margin-bottom: 20px;
    padding: 20px 24px;
  }

  .progress-header {
    margin-bottom: 20px;
  }

  .progress-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .order-steps {
    max-width: 800px;
  }

  .order-steps :deep(.el-step__head.is-success) {
    color: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }

  .order-steps :deep(.el-step__title.is-success) {
    font-size: 14px;
    color: var(--el-color-primary);
  }

  .order-steps :deep(.el-step__icon.is-success) {
    background-color: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }

  .order-steps :deep(.el-step__icon.is-success .el-step__icon-inner) {
    color: #fff;
  }

  .order-steps :deep(.el-step__description.is-success) {
    color: var(--el-color-primary);
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 10px;
  }

  .order-info-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-bottom: 20px;
    padding: 20px 24px;
    background: var(--bg-section);
    border-radius: 8px;
  }

  .order-info-column {
    padding: 0;
  }

  .info-header {
    margin-bottom: 16px;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .info-item {
    display: flex;
    margin-bottom: 10px;
  }

  .info-label {
    flex-shrink: 0;
    color: var(--text-disabled);
    font-size: 14px;
  }

  .info-value {
    flex: 1;
    color: var(--text-secondary);
    font-size: 14px;
    word-break: break-all;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .phone-toggle-icon {
    cursor: pointer;
    color: var(--text-disabled);
    margin-left: 4px;
  }

  .phone-toggle-icon:hover {
    color: var(--el-color-primary);
  }

  .product-info-container {
    border: 1px solid var(--border-light);
    border-radius: 8px;
    padding: 20px 12px;
  }

  .product-info-container :deep(.el-table__header th) {
    background-color: var(--bg-section);
  }

  .product-cell {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .product-image {
    width: 60px;
    height: 60px;
    object-fit: cover;
    border-radius: 4px;
    flex-shrink: 0;
  }

  .product-name {
    flex: 1;
    font-size: 14px;
    color: var(--text-secondary);
    line-height: 1.4;
  }

  .price {
    font-size: 14px;
    color: var(--text-secondary);
  }

  .order-summary {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    font-size: 14px;
    gap: 24px;
    padding: 16px 0 0;
  }

  .summary-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .summary-label {
    color: var(--text-disabled);
  }

  .summary-value {
    color: var(--text-secondary);
  }
</style>
