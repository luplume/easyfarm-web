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
      />

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />
    </ElCard>

    <OrderDetailDialog v-model="dialogVisible" :order-id="currentOrderId" />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetOrderList } from '@/api/order'
  import OrderSearch from './modules/order-search.vue'
  import OrderDetailDialog from './modules/order-detail-dialog.vue'
  import { ElTag, ElImage, ElIcon } from 'element-plus'
  import { View, Hide } from '@element-plus/icons-vue'

  defineOptions({ name: 'OrderList' })

  type OrderListItem = Api.Order.OrderListItem

  const searchForm = ref({
    orderNo: undefined,
    status: undefined
  })

  const showSearchBar = ref(true)

  const dialogVisible = ref(false)
  const currentOrderId = ref<number | undefined>(undefined)

  const visibleConsumerPhones = ref<Set<number>>(new Set())
  const visibleReceiverPhones = ref<Set<number>>(new Set())

  const toggleConsumerPhoneVisibility = (orderId: number) => {
    if (visibleConsumerPhones.value.has(orderId)) {
      visibleConsumerPhones.value.delete(orderId)
    } else {
      visibleConsumerPhones.value.add(orderId)
    }
  }

  const toggleReceiverPhoneVisibility = (orderId: number) => {
    if (visibleReceiverPhones.value.has(orderId)) {
      visibleReceiverPhones.value.delete(orderId)
    } else {
      visibleReceiverPhones.value.add(orderId)
    }
  }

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

  const maskPhone = (phone: string | undefined) => {
    if (!phone) return '-'
    if (phone.length !== 11) return phone
    return `${phone.slice(0, 3)}****${phone.slice(-4)}`
  }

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
        size: 10
      },
      columnsFactory: () => [
        {
          prop: 'orderNo',
          label: '订单编号/时间',
          minWidth: 180,
          formatter: (row) =>
            h('div', { class: 'order-info' }, [
              h('div', { class: 'order-no' }, row.orderNo),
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
                          h('span', { style: 'color: #f56c6c;' }, `¥${item.unitPrice}`),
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
            return h(ElTag, { type: config.type, style: config.style }, () => config.text)
          }
        },
        {
          prop: 'operation',
          label: '操作',
          width: 80,
          fixed: 'right',
          formatter: (row) =>
            h('div', { class: 'flex items-center justify-center' }, [
              h(ArtButtonTable, {
                type: 'edit',
                icon: 'ri:eye-line',
                onClick: () => showDetailDialog(row.id)
              })
            ])
        }
      ]
    }
  })

  const showDetailDialog = (orderId?: number) => {
    if (orderId) {
      currentOrderId.value = orderId
      dialogVisible.value = true
    }
  }

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }
</script>
