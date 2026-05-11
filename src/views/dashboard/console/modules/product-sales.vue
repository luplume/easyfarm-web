<template>
  <div class="art-card h-105 p-5 mb-5 max-sm:mb-4">
    <div class="art-card-header">
      <div class="title">
        <h4>商品销量排行 TOP5</h4>
        <p>本月热销</p>
      </div>
    </div>
    <div class="h-[calc(100%-50px)] flex flex-col justify-start">
      <div
        class="flex-cb h-14 border-b border-g-200 last:border-b-0"
        v-for="(item, index) in salesList"
        :key="index"
      >
        <div class="flex-c">
          <span
            class="w-6 h-6 rounded-full flex-cc text-xs font-medium mr-3"
            :class="getRankClass(index)"
          >
            {{ item.rank }}
          </span>
          <div>
            <p class="text-sm font-medium">{{ item.productName }}</p>
            <p class="text-xs text-g-500">{{ item.salesCount }} 单</p>
          </div>
        </div>
        <span class="text-sm text-g-600">¥{{ formatRevenue(item.revenue) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { fetchProductSalesRank } from '@/api/dashboard'

  const salesList = ref<Api.Dashboard.ProductSalesRank[]>([])

  const toNumber = (val: number | string | undefined): number => {
    if (val === undefined || val === null) return 0
    return typeof val === 'string' ? parseFloat(val) : Number(val)
  }

  const formatRevenue = (val: number | string | undefined): string => {
    const num = toNumber(val)
    return num.toFixed(2)
  }

  const getRankClass = (index: number) => {
    const classes = ['bg-warning text-white', 'bg-g-400 text-white', 'bg-orange-400 text-white']
    return classes[index] || 'bg-g-200 text-g-600'
  }

  const fetchData = async () => {
    try {
      const data = await fetchProductSalesRank()
      if (data && Array.isArray(data)) {
        salesList.value = data.slice(0, 5)
      }
    } catch (error) {
      console.error('获取商品销量排行失败:', error)
      salesList.value = [
        { rank: 1, productName: '有机西红柿', salesCount: 328, revenue: 2624 },
        { rank: 2, productName: '农家土鸡蛋', salesCount: 296, revenue: 1776 },
        { rank: 3, productName: '新鲜黄瓜', salesCount: 256, revenue: 1536 },
        { rank: 4, productName: '生态大米', salesCount: 189, revenue: 3780 },
        { rank: 5, productName: '绿色蔬菜礼盒', salesCount: 156, revenue: 4680 }
      ]
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
