<template>
  <div class="art-card p-5 h-128 overflow-hidden mb-5 max-sm:mb-4">
    <div class="art-card-header">
      <div class="title">
        <h4>商品库存预警</h4>
        <p
          >库存不足<span class="text-danger">{{ warningCount }}</span
          >种</p
        >
      </div>
    </div>
    <div class="h-[calc(100%-50px)] overflow-auto">
      <ElScrollbar>
        <div
          class="flex-cb h-16 border-b border-g-200 last:border-b-0"
          v-for="(item, index) in stockList"
          :key="index"
        >
          <div>
            <p class="text-sm font-medium">{{ item.productName }}</p>
            <div class="flex items-center mt-1">
              <span class="text-xs text-g-500">库存:</span>
              <span
                class="ml-1 text-xs font-medium"
                :class="item.currentStock <= 10 ? 'text-danger' : 'text-warning'"
              >
                {{ item.currentStock }}
              </span>
              <span class="text-xs text-g-400 ml-2">最低: {{ item.minStock }}</span>
            </div>
          </div>
          <ElButton size="small" type="primary" @click="handleRestock(item.id)">补货</ElButton>
        </div>
      </ElScrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { ElButton } from 'element-plus'
  import { fetchStockWarning } from '@/api/dashboard'

  const stockList = ref<Api.Dashboard.StockWarningItem[]>([])

  const warningCount = computed(
    () => stockList.value.filter((item) => item.currentStock <= item.minStock).length
  )

  const fetchData = async () => {
    try {
      const data = await fetchStockWarning()
      if (data && Array.isArray(data)) {
        stockList.value = data
      }
    } catch (error) {
      console.error('获取库存预警数据失败:', error)
      stockList.value = [
        { id: 1, productName: '有机西红柿', currentStock: 8, minStock: 20 },
        { id: 2, productName: '农家土鸡蛋', currentStock: 15, minStock: 30 },
        { id: 3, productName: '新鲜黄瓜', currentStock: 12, minStock: 25 },
        { id: 4, productName: '生态大米', currentStock: 5, minStock: 15 },
        { id: 5, productName: '绿色蔬菜礼盒', currentStock: 3, minStock: 10 }
      ]
    }
  }

  const handleRestock = (id: number) => {
    console.log('补货:', id)
  }

  onMounted(() => {
    fetchData()
  })
</script>
