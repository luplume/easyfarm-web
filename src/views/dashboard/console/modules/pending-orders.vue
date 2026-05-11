<template>
  <div class="art-card p-5 h-128 overflow-hidden mb-5 max-sm:mb-4">
    <div class="art-card-header">
      <div class="title">
        <h4>待处理订单</h4>
        <p
          >待发货<span class="text-danger">{{ pendingCount }}</span
          >单</p
        >
      </div>
    </div>
    <div class="h-[calc(100%-50px)] overflow-auto">
      <ElScrollbar>
        <div
          class="flex-cb h-17.5 border-b border-g-200 last:border-b-0"
          v-for="(item, index) in orderList"
          :key="index"
        >
          <div>
            <p class="text-sm font-medium">{{ item.orderNo }}</p>
            <p class="text-xs text-g-500">{{ item.productName }} x{{ item.quantity }}</p>
          </div>
          <div class="flex gap-2">
            <ElButton size="small" type="primary" @click="handleShip(item.id)">发货</ElButton>
          </div>
        </div>
      </ElScrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { ElButton } from 'element-plus'
  import { fetchPendingOrders, shipOrder } from '@/api/dashboard'

  const orderList = ref<Api.Dashboard.PendingOrder[]>([])

  const pendingCount = computed(() => orderList.value.length)

  const fetchData = async () => {
    try {
      const data = await fetchPendingOrders({ size: 10 })
      if (data && Array.isArray(data)) {
        orderList.value = data
      }
    } catch (error) {
      console.error('获取待处理订单失败:', error)
      orderList.value = [
        {
          id: 1,
          orderNo: 'EF20241201001',
          productName: '有机西红柿',
          quantity: 5,
          customerName: '张三',
          createTime: '2024-12-01 10:30'
        },
        {
          id: 2,
          orderNo: 'EF20241201002',
          productName: '农家土鸡蛋',
          quantity: 10,
          customerName: '李四',
          createTime: '2024-12-01 09:15'
        },
        {
          id: 3,
          orderNo: 'EF20241201003',
          productName: '新鲜黄瓜',
          quantity: 8,
          customerName: '王五',
          createTime: '2024-11-30 16:45'
        },
        {
          id: 4,
          orderNo: 'EF20241201004',
          productName: '生态大米',
          quantity: 2,
          customerName: '赵六',
          createTime: '2024-11-30 14:20'
        },
        {
          id: 5,
          orderNo: 'EF20241201005',
          productName: '绿色蔬菜礼盒',
          quantity: 1,
          customerName: '钱七',
          createTime: '2024-11-29 11:00'
        }
      ]
    }
  }

  const handleShip = async (id: number) => {
    try {
      await shipOrder(id)
      orderList.value = orderList.value.filter((item) => item.id !== id)
    } catch (error) {
      console.error('发货失败:', error)
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
