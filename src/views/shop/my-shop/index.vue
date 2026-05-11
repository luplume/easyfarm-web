<template>
  <div class="w-full h-full p-0 bg-transparent border-none shadow-none">
    <div
      v-if="!hasShop"
      class="flex items-center justify-center"
      style="height: calc(100vh - 200px)"
    >
      <div class="text-center">
        <div class="mb-6">
          <ArtSvgIcon icon="ri:store-2-line" class="text-8xl text-gray-300 dark:text-gray-600" />
        </div>
        <h2 class="text-xl font-medium text-gray-600 dark:text-gray-400 mb-2">您还没有开设店铺</h2>
        <p class="text-sm text-gray-400 dark:text-gray-500 mb-6"
          >开设店铺后即可发布商品、管理订单</p
        >
        <ElButton type="primary" size="large" v-ripple @click="openCreateDrawer">
          立即开设店铺
        </ElButton>
      </div>
    </div>

    <div v-else class="relative flex-b max-md:block">
      <div class="w-100 mr-5 max-md:w-full max-md:mr-0">
        <div class="art-card-sm relative p-6 overflow-hidden">
          <div class="flex items-center mb-6">
            <ElImage
              class="w-20 h-20 rounded-lg object-cover"
              :src="shopInfo.avatar || defaultAvatar"
              fit="cover"
            />
            <div class="ml-4 flex-1">
              <h2 class="text-xl font-medium">{{ shopInfo.shopName || '我的店铺' }}</h2>
              <div class="flex items-center mt-2">
                <ElSwitch
                  v-model="shopInfo.status"
                  :active-value="1"
                  :inactive-value="0"
                  active-text="营业中"
                  inactive-text="休息中"
                  inline-prompt
                  :loading="statusLoading"
                  @change="handleStatusChange"
                />
              </div>
            </div>
          </div>

          <div class="space-y-3 mb-6">
            <div class="flex items-center py-2">
              <span class="w-24 text-gray-500 text-sm">店主</span>
              <span class="flex-1 text-sm">{{ shopInfo.farmerName || '-' }}</span>
            </div>
            <div class="flex items-center py-2">
              <span class="w-24 text-gray-500 text-sm">联系电话</span>
              <span class="flex-1 text-sm">{{ shopInfo.phone || '-' }}</span>
            </div>
            <div class="flex items-center py-2">
              <span class="w-24 text-gray-500 text-sm">店铺地址</span>
              <span class="flex-1 text-sm">{{ fullAddress || '-' }}</span>
            </div>
            <div class="flex items-start py-2">
              <span class="w-24 text-gray-500 text-sm flex-shrink-0">店铺描述</span>
              <span class="flex-1 text-sm">{{ shopInfo.description || '-' }}</span>
            </div>
            <div class="flex items-center py-2">
              <span class="w-24 text-gray-500 text-sm">开店时间</span>
              <span class="flex-1 text-sm">{{ shopInfo.openTime || '-' }}</span>
            </div>
          </div>

          <div class="flex justify-center">
            <ElButton type="primary" v-ripple @click="openEditDrawer"> 编辑店铺信息</ElButton>
          </div>
        </div>

        <div class="art-card-sm mt-5 p-4">
          <h3 class="text-base font-medium mb-4">快捷操作</h3>
          <div class="grid grid-cols-2 gap-3">
            <div
              v-for="item in quickActions"
              :key="item.name"
              class="flex flex-col items-center p-3 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              @click="handleQuickAction(item.action)"
            >
              <div
                class="w-10 h-10 rounded-lg flex items-center justify-center mb-2"
                :style="{ backgroundColor: item.bgColor }"
              >
                <ArtSvgIcon :icon="item.icon" class="text-xl" :style="{ color: item.color }" />
              </div>
              <span class="text-sm">{{ item.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex-1 overflow-hidden max-md:w-full max-md:mt-3.5">
        <div class="art-card-sm p-4">
          <h3 class="text-base font-medium mb-4">店铺数据概览</h3>
          <ElRow :gutter="16">
            <ElCol :sm="12" :md="6" v-for="stat in shopStats" :key="stat.label">
              <div class="stat-card p-4 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-500">{{ stat.label }}</span>
                  <div
                    class="w-8 h-8 rounded-lg flex items-center justify-center"
                    :style="{ backgroundColor: stat.bgColor }"
                  >
                    <ArtSvgIcon :icon="stat.icon" :style="{ color: stat.color }" />
                  </div>
                </div>
                <div class="mt-2">
                  <span class="text-2xl font-semibold">{{ stat.value }}</span>
                </div>
              </div>
            </ElCol>
          </ElRow>
        </div>

        <div class="art-card-sm mt-5 p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-medium">热销商品</h3>
            <ElButton text type="primary" @click="goToProductList">
              查看全部
              <ArtSvgIcon icon="ri:arrow-right-line" class="ml-1" />
            </ElButton>
          </div>
          <ElTable :data="hotProducts" stripe>
            <ElTableColumn prop="coverImage" label="商品图片" width="80">
              <template #default="{ row }">
                <ElImage
                  :src="row.coverImage"
                  :preview-src-list="[row.coverImage]"
                  style="width: 50px; height: 50px"
                  fit="cover"
                  preview-teleported
                />
              </template>
            </ElTableColumn>
            <ElTableColumn
              prop="productName"
              label="商品名称"
              min-width="150"
              show-overflow-tooltip
            />
            <ElTableColumn prop="price" label="价格" width="100">
              <template #default="{ row }"> ¥{{ row.price }}</template>
            </ElTableColumn>
            <ElTableColumn prop="stock" label="库存" width="80" />
            <ElTableColumn prop="status" label="状态" width="80">
              <template #default="{ row }">
                <ElTag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '上架' : '下架' }}
                </ElTag>
              </template>
            </ElTableColumn>
          </ElTable>
        </div>

        <div class="art-card-sm mt-5 p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-medium">最近订单</h3>
            <ElButton text type="primary" @click="goToOrderList">
              查看全部
              <ArtSvgIcon icon="ri:arrow-right-line" class="ml-1" />
            </ElButton>
          </div>
          <ElTable :data="recentOrders" stripe>
            <ElTableColumn prop="orderNo" label="订单号" min-width="150" show-overflow-tooltip />
            <ElTableColumn prop="consumerNickname" label="买家" width="120" />
            <ElTableColumn prop="totalAmount" label="金额" width="100">
              <template #default="{ row }"> ¥{{ row.totalAmount }}</template>
            </ElTableColumn>
            <ElTableColumn prop="status" label="状态" width="100">
              <template #default="{ row }">
                <ElTag :type="getOrderStatusType(row.status)" size="small">
                  {{ getOrderStatusText(row.status) }}
                </ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn prop="createdTime" label="下单时间" width="160" />
          </ElTable>
        </div>
      </div>
    </div>

    <ShopEditDrawer v-model="editDrawerVisible" :shop-data="shopInfo" @success="refreshShopInfo" />
    <ShopCreateDrawer v-model="createDrawerVisible" @success="refreshShopInfo" />
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import {
    fetchCurrentShop,
    fetchToggleShopStatus,
    fetchCurrentShopStats,
    fetchHotProducts,
    fetchRecentOrders
  } from '@/api/shop'
  import ShopEditDrawer from './modules/shop-edit-drawer.vue'
  import ShopCreateDrawer from './modules/shop-create-drawer.vue'

  defineOptions({ name: 'MyShop' })

  const router = useRouter()

  const defaultAvatar = 'https://picsum.photos/seed/shop/200/200'

  const shopInfo = ref<Api.Shop.ShopInfo>({
    id: 0,
    shopName: '',
    avatar: '',
    description: '',
    farmerId: 0,
    farmerName: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detailAddress: '',
    status: 1,
    openTime: '',
    createdTime: '',
    updatedTime: ''
  })

  const hasShop = computed(() => shopInfo.value.id > 0)

  const fullAddress = computed(() => {
    const { province, city, district, detailAddress } = shopInfo.value
    const parts = [province, city, district, detailAddress].filter(Boolean)
    return parts.join('') || ''
  })

  const shopStats = ref([
    {
      label: '总销售额',
      value: '¥0',
      icon: 'ri:money-cny-circle-line',
      color: '#52c41a',
      bgColor: '#f6ffed'
    },
    {
      label: '总订单数',
      value: '0',
      icon: 'ri:file-list-3-line',
      color: '#1890ff',
      bgColor: '#e6f7ff'
    },
    {
      label: '商品数量',
      value: '0',
      icon: 'ri:shopping-bag-line',
      color: '#722ed1',
      bgColor: '#f9f0ff'
    },
    {
      label: '本月销售额',
      value: '¥0',
      icon: 'ri:line-chart-line',
      color: '#faad14',
      bgColor: '#fffbe6'
    }
  ])

  const hotProducts = ref<Api.Shop.HotProduct[]>([])
  const recentOrders = ref<Api.Shop.RecentOrder[]>([])
  const editDrawerVisible = ref(false)
  const createDrawerVisible = ref(false)
  const statusLoading = ref(false)

  const quickActions = [
    {
      name: '发布商品',
      icon: 'ri:add-circle-line',
      action: 'addProduct',
      color: '#1890ff',
      bgColor: '#e6f7ff'
    },
    {
      name: '订单管理',
      icon: 'ri:file-list-3-line',
      action: 'orderList',
      color: '#52c41a',
      bgColor: '#f6ffed'
    },
    {
      name: '商品管理',
      icon: 'ri:shopping-bag-line',
      action: 'productList',
      color: '#722ed1',
      bgColor: '#f9f0ff'
    },
    {
      name: '数据统计',
      icon: 'ri:bar-chart-box-line',
      action: 'statistics',
      color: '#faad14',
      bgColor: '#fffbe6'
    }
  ]

  const getOrderStatusType = (status: number) => {
    const types: Record<number, 'warning' | 'primary' | 'success' | 'danger' | 'info'> = {
      0: 'warning',
      1: 'primary',
      2: 'success',
      3: 'danger',
      4: 'info'
    }
    return types[status] || 'info'
  }

  const getOrderStatusText = (status: number) => {
    const texts: Record<number, string> = {
      0: '待付款',
      1: '待发货',
      2: '已完成',
      3: '已取消',
      4: '已退款'
    }
    return texts[status] || '未知'
  }

  const loadShopInfo = async () => {
    try {
      const data = await fetchCurrentShop()
      if (data) {
        shopInfo.value = data
      } else {
        shopInfo.value.id = 0
      }
    } catch (error) {
      console.error('获取店铺信息失败:', error)
      shopInfo.value.id = 0
    }
  }

  const loadShopStats = async () => {
    try {
      const data = await fetchCurrentShopStats()
      if (data) {
        shopStats.value[0].value = `¥${data.totalSales || 0}`
        shopStats.value[1].value = `${data.totalOrders || 0}`
        shopStats.value[2].value = `${data.totalProducts || 0}`
        shopStats.value[3].value = `¥${data.monthlySales || 0}`
      }
    } catch (error) {
      console.error('获取店铺统计数据失败:', error)
    }
  }

  const loadHotProducts = async () => {
    try {
      const data = await fetchHotProducts(5)
      hotProducts.value = data || []
    } catch (error) {
      console.error('获取热销商品失败:', error)
    }
  }

  const loadRecentOrders = async () => {
    try {
      const data = await fetchRecentOrders(5)
      recentOrders.value = data || []
    } catch (error) {
      console.error('获取最近订单失败:', error)
    }
  }

  const openEditDrawer = () => {
    editDrawerVisible.value = true
  }

  const openCreateDrawer = () => {
    createDrawerVisible.value = true
  }

  const refreshShopInfo = () => {
    loadShopInfo()
    if (hasShop.value) {
      loadShopStats()
      loadHotProducts()
      loadRecentOrders()
    }
  }

  const handleStatusChange = async (status: number) => {
    statusLoading.value = true
    try {
      await fetchToggleShopStatus(status)
      ElMessage.success(status === 1 ? '店铺营业' : '店铺休息')
    } catch (error) {
      shopInfo.value.status = status === 1 ? 0 : 1
      console.error('更新店铺状态失败:', error)
    } finally {
      statusLoading.value = false
    }
  }

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'addProduct':
        router.push('/product/list')
        ElMessage.info('请在商品列表页添加新商品')
        break
      case 'orderList':
        router.push('/order/list')
        break
      case 'productList':
        router.push('/product/list')
        break
      case 'statistics':
        ElMessage.info('数据统计功能开发中')
        break
    }
  }

  const goToProductList = () => {
    router.push('/product/list')
  }

  const goToOrderList = () => {
    router.push('/order/list')
  }

  onMounted(async () => {
    await loadShopInfo()
    if (hasShop.value) {
      loadShopStats()
      loadHotProducts()
      loadRecentOrders()
    }
  })
</script>

<style scoped>
  .stat-card {
    transition: all 0.3s ease;
  }

  .stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
</style>
