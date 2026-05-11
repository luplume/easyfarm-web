<template>
  <div>
    <CardList></CardList>

    <ElRow :gutter="20">
      <ElCol :sm="24" :md="12" :lg="10">
        <CategorySales v-if="isAdmin" />
        <ProductSales v-else />
      </ElCol>
      <ElCol :sm="24" :md="12" :lg="14">
        <SalesOverview />
      </ElCol>
    </ElRow>

    <!-- <ElRow :gutter="20" v-if="!isAdmin">
      <ElCol :sm="24" :md="12" :lg="12">
        <PendingOrders />
      </ElCol>
      <ElCol :sm="24" :md="12" :lg="12">
        <StockWarning />
      </ElCol>
    </ElRow> -->

    <!-- <AboutProject /> -->
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'
  import CardList from './modules/card-list.vue'
  import SalesOverview from './modules/sales-overview.vue'
  import CategorySales from './modules/category-sales.vue'
  import ProductSales from './modules/product-sales.vue'
  // import PendingFarmers from './modules/pending-farmers.vue'
  // import PendingOrders from './modules/pending-orders.vue'
  // import SystemActivity from './modules/system-activity.vue'
  // import StockWarning from './modules/stock-warning.vue'
  // import AboutProject from './modules/about-project.vue'

  const userStore = useUserStore()

  const isAdmin = computed(() => {
    const roles = userStore.info.roles || []
    return roles.includes(ROLE_CODE.SUPER_ADMIN) || roles.includes(ROLE_CODE.ADMIN)
  })

  defineOptions({ name: 'Console' })
</script>
