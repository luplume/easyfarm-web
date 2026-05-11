<template>
  <div class="art-card h-105 p-5 mb-5 max-sm:mb-4">
    <div class="art-card-header">
      <div class="title">
        <h4>{{ chartTitle }}</h4>
        <p>今年增长<span class="text-success">+15%</span></p>
      </div>
    </div>
    <ArtLineChart
      height="calc(100% - 56px)"
      :data="chartData"
      :xAxisData="xAxisData"
      :showAreaColor="true"
      :showAxisLine="false"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'
  import ArtLineChart from '@/components/core/charts/art-line-chart/index.vue'
  import { fetchAdminSalesTrend, fetchFarmerSalesTrend } from '@/api/dashboard'

  const userStore = useUserStore()

  const isFarmer = computed(() => {
    const roles = userStore.info.roles || []
    return roles.includes(ROLE_CODE.FARMER)
  })

  const chartTitle = computed(() => (isFarmer.value ? '店铺销售趋势' : '平台销售趋势'))

  const chartData = ref<number[]>([0, 0, 0, 0, 0, 0])
  const xAxisData = ref<string[]>(['', '', '', '', '', ''])

  const toNumber = (val: number | string | undefined): number => {
    if (val === undefined || val === null) return 0
    return typeof val === 'string' ? parseFloat(val) : Number(val)
  }

  const formatMonth = (monthStr: string): string => {
    const [year, month] = monthStr.split('-')
    return `${month}月`
  }

  const fetchData = async () => {
    try {
      const trendData = isFarmer.value
        ? await fetchFarmerSalesTrend()
        : await fetchAdminSalesTrend()
      if (trendData && Array.isArray(trendData)) {
        xAxisData.value = trendData.map((item) => formatMonth(item.month))
        chartData.value = trendData.map((item) => toNumber(item.amount))
      }
    } catch (error) {
      console.error('获取销售趋势数据失败:', error)
      xAxisData.value = ['1月', '2月', '3月', '4月', '5月', '6月']
      chartData.value = isFarmer.value
        ? [8500, 9200, 7800, 11000, 13500, 15600]
        : [52000, 68000, 75000, 82000, 98000, 110000]
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
