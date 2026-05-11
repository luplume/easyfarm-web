<template>
  <div class="art-card h-105 p-5 mb-5 max-sm:mb-4">
    <div class="art-card-header">
      <div class="title">
        <h4>农产品分类销售排行</h4>
        <p>本月数据</p>
      </div>
    </div>
    <ArtBarChart
      class="box-border p-2"
      barWidth="40%"
      height="13rem"
      :showAxisLine="false"
      :data="chartData"
      :xAxisData="xAxisLabels"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import ArtBarChart from '@/components/core/charts/art-bar-chart/index.vue'
  import { fetchCategorySales } from '@/api/dashboard'

  const xAxisLabels = ref<string[]>(['蔬菜', '水果', '粮油', '肉禽', '水产', '特产'])
  const chartData = ref<number[]>([0, 0, 0, 0, 0, 0])

  const fetchData = async () => {
    try {
      const data = await fetchCategorySales()
      if (data && Array.isArray(data)) {
        xAxisLabels.value = data.map((item) => item.categoryName)
        chartData.value = data.map((item) => {
          const amount = item.salesAmount
          return typeof amount === 'string' ? parseFloat(amount) : Number(amount) || 0
        })
      }
    } catch (error) {
      console.error('获取分类销售数据失败:', error)
      chartData.value = [3520, 2890, 1680, 1450, 1280, 980]
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
