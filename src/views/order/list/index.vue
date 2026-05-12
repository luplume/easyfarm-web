<template>
  <div class="art-full-height">
    <OrderSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    />

    <ElCard
      class="art-table-card"
      shadow="never"
      :style="{ 'margin-top': showSearchBar ? '12px' : '0' }"
    >
      <ArtTableHeader
        v-model:columns="columnChecks"
        v-model:showSearchBar="showSearchBar"
        :loading="loading"
        @refresh="refreshData"
      >
        <template #left>
          <div class="status-tabs">
            <span
              v-for="item in statusOptions"
              :key="item.value"
              class="status-tab-item"
              :class="{ active: statusFilter === item.value }"
              @click="handleStatusFilterChange(item.value)"
            >
              {{ item.label }}
            </span>
          </div>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />
    </ElCard>

    <OrderDetailDrawer v-model="dialogVisible" :order-id="currentOrderId" />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonMore, { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import {
    fetchGetOrderList,
    fetchCancelOrder,
    fetchShipOrder,
    fetchCancelShip,
    fetchConfirmReceive
  } from '@/api/order'
  import OrderSearch from './modules/order-search.vue'
  import OrderDetailDrawer from './modules/order-detail-drawer.vue'
  import { ElTag, ElImage, ElIcon, ElMessage, ElMessageBox } from 'element-plus'
  import { View, Hide, DocumentCopy } from '@element-plus/icons-vue'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'

  defineOptions({ name: 'OrderList' })

  type OrderListItem = Api.Order.OrderListItem

  const userStore = useUserStore()
  const isFarmer = computed(() => userStore.info?.roles?.includes(ROLE_CODE.FARMER) ?? false)
  const isAdmin = computed(
    () =>
      (userStore.info?.roles?.includes(ROLE_CODE.SUPER_ADMIN) ?? false) ||
      (userStore.info?.roles?.includes(ROLE_CODE.ADMIN) ?? false)
  )

  const searchForm = ref<{
    orderNo?: string
    status?: number
  }>({
    orderNo: undefined,
    status: undefined
  })

  const statusFilter = ref<number | undefined>(undefined)

  const statusOptions = [
    { label: '全部', value: undefined },
    { label: '待支付', value: 0 },
    { label: '待发货', value: 1 },
    { label: '已发货', value: 2 },
    { label: '已完成', value: 3 },
    { label: '已取消', value: 4 },
    { label: '已退款', value: 5 }
  ]

  /** 状态筛选切换处理 */
  const handleStatusFilterChange = (value: number | undefined) => {
    statusFilter.value = value
    searchForm.value.status = value
    handleSearch({ ...searchForm.value, status: value })
  }

  const showSearchBar = ref(true)

  const dialogVisible = ref(false)
  const currentOrderId = ref<number | undefined>(undefined)

  const visibleConsumerPhones = ref<Set<number>>(new Set())
  const visibleReceiverPhones = ref<Set<number>>(new Set())

  /** 切换买家电话可见性 */
  const toggleConsumerPhoneVisibility = (orderId: number) => {
    if (visibleConsumerPhones.value.has(orderId)) {
      visibleConsumerPhones.value.delete(orderId)
    } else {
      visibleConsumerPhones.value.add(orderId)
    }
  }

  /** 切换收货人电话可见性 */
  const toggleReceiverPhoneVisibility = (orderId: number) => {
    if (visibleReceiverPhones.value.has(orderId)) {
      visibleReceiverPhones.value.delete(orderId)
    } else {
      visibleReceiverPhones.value.add(orderId)
    }
  }

  /** 获取订单状态配置 */
  const getStatusConfig = (status: number) => {
    const configMap: Record<
      number,
      {
        type: 'warning' | 'success' | 'primary' | 'info' | 'danger'
        text: string
        style?: string
      }
    > = {
      0: { type: 'warning', text: '待支付' },
      1: {
        type: '',
        text: '待发货',
        style: 'background-color: #ecf5ff; border-color: #d9ecff; color: #409eff'
      },
      2: { type: 'primary', text: '已发货' },
      3: { type: 'success', text: '已完成' },
      4: { type: 'info', text: '已取消' },
      5: { type: 'danger', text: '已退款' }
    }
    return configMap[status] || { type: 'info', text: '未知' }
  }

  /** 手机号脱敏处理 */
  const maskPhone = (phone: string | undefined) => {
    if (!phone) return '-'
    if (phone.length !== 11) return phone
    return `${phone.slice(0, 3)}****${phone.slice(-4)}`
  }

  /** 复制订单号 */
  const copyOrderNo = async (orderNo: string | undefined) => {
    if (!orderNo) return
    try {
      await navigator.clipboard.writeText(orderNo)
      ElMessage.success('复制成功')
    } catch {
      ElMessage.error('复制失败')
    }
  }

  /** 渲染买家电话（支持显示/隐藏切换） */
  const renderConsumerPhone = (phone: string | undefined, orderId: number) => {
    if (!phone) return '-'
    const isVisible = visibleConsumerPhones.value.has(orderId)
    const displayPhone = isVisible ? phone : maskPhone(phone)
    return h('div', { style: 'display: flex; align-items: center; gap: 4px;' }, [
      h('span', {}, displayPhone),
      h(
        'span',
        {
          style: 'cursor: pointer; color: #909399; display: flex; align-items: center;',
          onClick: (e: Event) => {
            e.stopPropagation()
            toggleConsumerPhoneVisibility(orderId)
          }
        },
        h(ElIcon, { size: 14 }, () => h(isVisible ? Hide : View))
      )
    ])
  }

  /** 渲染收货人电话（支持显示/隐藏切换） */
  const renderReceiverPhone = (phone: string | undefined, orderId: number) => {
    if (!phone) return '-'
    const isVisible = visibleReceiverPhones.value.has(orderId)
    const displayPhone = isVisible ? phone : maskPhone(phone)
    return h('div', { style: 'display: flex; align-items: center; gap: 4px;' }, [
      h('span', {}, displayPhone),
      h(
        'span',
        {
          style: 'cursor: pointer; color: #909399; display: flex; align-items: center;',
          onClick: (e: Event) => {
            e.stopPropagation()
            toggleReceiverPhoneVisibility(orderId)
          }
        },
        h(ElIcon, { size: 14 }, () => h(isVisible ? Hide : View))
      )
    ])
  }

  const getCurrentRole = () => {
    if (isAdmin.value) return ROLE_CODE.ADMIN
    if (isFarmer.value) return ROLE_CODE.FARMER
    return undefined
  }

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    searchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchGetOrderList,
      apiParams: {
        current: 1,
        size: 10,
        currentRole: getCurrentRole()
      },
      columnsFactory: () => [
        {
          prop: 'orderNo',
          label: '订单编号/时间',
          minWidth: 180,
          formatter: (row) =>
            h('div', { class: 'order-info' }, [
              h(
                'div',
                { class: 'order-no', style: 'display: flex; align-items: center; gap: 4px;' },
                [
                  h('span', {}, row.orderNo),
                  h(
                    'span',
                    {
                      style: 'cursor: pointer; color: #909399; display: flex; align-items: center;',
                      onClick: (e: Event) => {
                        e.stopPropagation()
                        copyOrderNo(row.orderNo)
                      }
                    },
                    h(ElIcon, { size: 14 }, () => h(DocumentCopy))
                  )
                ]
              ),
              h(
                'div',
                {
                  class: 'order-time',
                  style: 'font-size: 13px; color: #909399; margin-top: 4px;'
                },
                row.createdTime
              )
            ])
        },
        {
          prop: 'orderDetails',
          label: '商品信息',
          minWidth: 280,
          formatter: (row) => {
            const details = row.orderDetails || []
            if (details.length === 0) return '-'
            return h(
              'div',
              { class: 'product-list', style: 'display: flex; flex-direction: column; gap: 8px;' },
              details.map((item) =>
                h(
                  'div',
                  {
                    class: 'product-item',
                    style: 'display: flex; align-items: center; gap: 10px;'
                  },
                  [
                    h(ElImage, {
                      src: item.coverImage,
                      style: 'width: 50px; height: 50px; border-radius: 4px; flex-shrink: 0;',
                      fit: 'cover',
                      lazy: true
                    }),
                    h('div', { class: 'product-info', style: 'flex: 1; min-width: 0;' }, [
                      h(
                        'div',
                        {
                          class: 'product-name',
                          style: 'overflow: hidden; text-overflow: ellipsis; white-space: nowrap;'
                        },
                        item.productName
                      ),
                      h(
                        'div',
                        {
                          class: 'product-meta',
                          style: 'display: flex; align-items: center; gap: 8px; margin-top: 4px;'
                        },
                        [
                          h('span', {}, `¥${item.unitPrice}`),
                          h(
                            'span',
                            { style: 'color: #909399; font-size: 13px;' },
                            `x${item.quantity}`
                          )
                        ]
                      )
                    ])
                  ]
                )
              )
            )
          }
        },
        {
          prop: 'totalAmount',
          label: '订单金额',
          width: 100,
          formatter: (row) => `¥${row.totalAmount}`
        },
        {
          prop: 'consumerNickname',
          label: '用户信息',
          minWidth: 120,
          formatter: (row) =>
            h('div', { class: 'user-info' }, [
              h('div', {}, row.consumerNickname || '-'),
              h(
                'div',
                { style: 'font-size: 13px; color: #909399; margin-top: 4px;' },
                renderConsumerPhone(row.consumerPhone, row.id)
              )
            ])
        },
        {
          prop: 'receiver',
          label: '收货信息',
          minWidth: 180,
          formatter: (row) =>
            h('div', { class: 'receiver-info' }, [
              h('div', {}, row.receiver || '-'),
              h(
                'div',
                { style: 'font-size: 13px; color: #909399; margin-top: 4px;' },
                renderReceiverPhone(row.phone, row.id)
              ),
              h(
                'div',
                {
                  style:
                    'font-size: 13px; color: #909399; margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;'
                },
                row.fullAddress ||
                  `${row.province}${row.city}${row.district}${row.detailAddress}` ||
                  '-'
              )
            ])
        },
        {
          prop: 'status',
          label: '订单状态',
          width: 100,
          formatter: (row) => {
            const config = getStatusConfig(row.status)
            return h(
              ElTag,
              { type: config.type || undefined, style: config.style },
              () => config.text
            )
          }
        },
        {
          prop: 'operation',
          label: '操作',
          width: 80,
          fixed: 'right',
          formatter: (row) => {
            const menuItems: ButtonMoreItem[] = [
              {
                key: 'detail',
                label: '查看详情',
                icon: 'ri:eye-line'
              }
            ]

            if (isFarmer.value) {
              if (row.status === 0 || row.status === 1) {
                menuItems.push({
                  key: 'cancel',
                  label: '取消订单',
                  icon: 'ri:close-circle-line',
                  color: '#f56c6c'
                })
              }

              if (row.status === 1) {
                menuItems.push({
                  key: 'ship',
                  label: '去发货',
                  icon: 'ri:send-plane-line'
                })
              }

              if (row.status === 2) {
                menuItems.push({
                  key: 'cancelShip',
                  label: '取消发货',
                  icon: 'ri:close-circle-line',
                  color: '#f56c6c'
                })
                menuItems.push({
                  key: 'confirm',
                  label: '确认收货',
                  icon: 'ri:checkbox-circle-line'
                })
              }
            }

            if (menuItems.length === 1) {
              return h(ArtButtonTable, {
                type: 'view',
                onClick: () => showDetailDialog(row.id)
              })
            }

            return h(ArtButtonMore, {
              list: menuItems,
              onClick: (item: ButtonMoreItem) => handleOperationClick(item, row)
            })
          }
        }
      ]
    }
  })

  /** 显示订单详情弹窗 */
  const showDetailDialog = (orderId?: number) => {
    if (orderId) {
      currentOrderId.value = orderId
      dialogVisible.value = true
    }
  }

  /** 操作按钮点击事件处理 */
  const handleOperationClick = (item: ButtonMoreItem, row: OrderListItem) => {
    switch (item.key) {
      case 'detail':
        showDetailDialog(row.id)
        break
      case 'cancel':
        handleCancelOrder(row.id)
        break
      case 'ship':
        handleShipOrder(row.id)
        break
      case 'cancelShip':
        handleCancelShip(row.id)
        break
      case 'confirm':
        handleConfirmReceive(row.id)
        break
    }
  }

  /** 取消订单 */
  const handleCancelOrder = async (orderId: number) => {
    try {
      await ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await fetchCancelOrder(orderId)
      ElMessage.success('订单已取消')
      await refreshData()
    } catch {
      // 用户取消操作
    }
  }

  /** 订单发货 */
  const handleShipOrder = async (orderId: number) => {
    try {
      await ElMessageBox.confirm('确定要发货吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      })
      await fetchShipOrder(orderId)
      ElMessage.success('发货成功')
      await refreshData()
    } catch {
      // 用户取消操作
    }
  }

  /** 取消发货 */
  const handleCancelShip = async (orderId: number) => {
    try {
      await ElMessageBox.confirm('确定要取消发货吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await fetchCancelShip(orderId)
      ElMessage.success('已取消发货')
      await refreshData()
    } catch {
      // 用户取消操作
    }
  }

  /** 确认收货 */
  const handleConfirmReceive = async (orderId: number) => {
    try {
      await ElMessageBox.confirm('确定已收货吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      })
      await fetchConfirmReceive(orderId)
      ElMessage.success('已确认收货')
      await refreshData()
    } catch {
      // 用户取消操作
    }
  }

  /** 搜索处理 */
  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params, { currentRole: getCurrentRole() })
    getData()
  }
</script>

<style scoped>
  @reference '@styles/core/tailwind.css';

  .status-tabs {
    display: flex;
    gap: 8px;
  }

  .status-tab-item {
    padding: 0 12px;
    height: 32px;
    font-size: 14px;
    color: #606266;
    cursor: pointer;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(128, 128, 128, 0.1);
  }

  .status-tab-item:hover {
    background-color: rgba(128, 128, 128, 0.2);
  }

  .status-tab-item.active {
    color: white;
    background-color: var(--el-color-primary);
  }
</style>
