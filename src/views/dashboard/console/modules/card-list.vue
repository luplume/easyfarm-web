<template>
  <ElRow :gutter="20" class="flex">
    <ElCol v-for="(item, index) in dataList" :key="index" :sm="12" :md="6" :lg="6">
      <div class="art-card relative flex flex-col justify-center h-35 px-5 mb-5 max-sm:mb-4">
        <span class="text-g-700 text-sm">{{ item.des }}</span>
        <ArtCountTo class="text-[26px] font-medium mt-2" :target="item.num" :duration="1300" />
        <div class="flex-c mt-1">
          <span class="text-xs text-g-600">较上周</span>
          <span
            class="ml-1 text-xs font-semibold"
            :class="[item.change.indexOf('+') === -1 ? 'text-danger' : 'text-success']"
          >
            {{ item.change }}
          </span>
        </div>
        <div
          class="absolute top-0 bottom-0 right-5 m-auto size-12.5 rounded-xl flex-cc bg-theme/10"
        >
          <ArtSvgIcon :icon="item.icon" class="text-xl text-theme" />
        </div>
      </div>
    </ElCol>
  </ElRow>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'
  import ArtCountTo from '@/components/core/text-effect/art-count-to/index.vue'
  import ArtSvgIcon from '@/components/core/base/art-svg-icon/index.vue'
  import { fetchAdminStats, fetchFarmerStats } from '@/api/dashboard'

  interface CardDataItem {
    des: string
    icon: string
    startVal: number
    duration: number
    num: number
    change: string
  }

  const userStore = useUserStore()

  const isFarmer = computed(() => {
    const roles = userStore.info.roles || []
    return roles.includes(ROLE_CODE.FARMER)
  })

  const adminCardData = ref<CardDataItem[]>([
    {
      des: '平台交易额',
      icon: 'ri:wallet-line',
      startVal: 0,
      duration: 1000,
      num: 0,
      change: '+0%'
    },
    {
      des: '本月订单',
      icon: 'ri:shopping-cart-line',
      startVal: 0,
      duration: 1000,
      num: 0,
      change: '+0%'
    },
    {
      des: '活跃农户数',
      icon: 'ri:user-3-line',
      startVal: 0,
      duration: 1000,
      num: 0,
      change: '+0%'
    },
    {
      des: '待审核农户',
      icon: 'ri:file-text-line',
      startVal: 0,
      duration: 1000,
      num: 0,
      change: '+0'
    }
  ])

  const farmerCardData = ref<CardDataItem[]>([
    {
      des: '本月销售额',
      icon: 'ri:money-cny-circle-line',
      startVal: 0,
      duration: 1000,
      num: 0,
      change: '+0%'
    },
    {
      des: '本月订单',
      icon: 'ri:file-list-3-line',
      startVal: 0,
      duration: 1000,
      num: 0,
      change: '+0'
    },
    { des: '待发货订单', icon: 'ri:truck-line', startVal: 0, duration: 1000, num: 0, change: '+0' },
    {
      des: '在售商品',
      icon: 'ri:shopping-bag-line',
      startVal: 0,
      duration: 1000,
      num: 0,
      change: '+0'
    }
  ])

  const dataList = computed(() => (isFarmer.value ? farmerCardData.value : adminCardData.value))

  const toNumber = (val: number | string | undefined): number => {
    if (val === undefined || val === null) return 0
    return typeof val === 'string' ? parseFloat(val) : Number(val)
  }

  const fetchData = async () => {
    try {
      if (isFarmer.value) {
        const stats = await fetchFarmerStats()
        farmerCardData.value = [
          {
            des: '本月销售额',
            icon: 'ri:money-cny-circle-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.monthSales),
            change: '+23%'
          },
          {
            des: '本月订单',
            icon: 'ri:file-list-3-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.monthOrders),
            change: '+3'
          },
          {
            des: '待发货订单',
            icon: 'ri:truck-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.pendingOrders),
            change: '+2'
          },
          {
            des: '在售商品',
            icon: 'ri:shopping-bag-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.onSaleProducts),
            change: '+2'
          }
        ]
      } else {
        const stats = await fetchAdminStats()
        adminCardData.value = [
          {
            des: '平台交易额',
            icon: 'ri:wallet-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.totalTransactionAmount),
            change: '+15%'
          },
          {
            des: '本月订单',
            icon: 'ri:shopping-cart-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.monthOrders),
            change: '+12%'
          },
          {
            des: '活跃农户数',
            icon: 'ri:user-3-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.activeFarmers),
            change: '+8%'
          },
          {
            des: '待审核农户',
            icon: 'ri:file-text-line',
            startVal: 0,
            duration: 1000,
            num: toNumber(stats.pendingFarmers),
            change: '+5'
          }
        ]
      }
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
