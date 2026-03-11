<template>
  <ArtSearchBar
    ref="searchBarRef"
    v-model="formData"
    :items="formItems"
    :rules="rules"
    @reset="handleReset"
    @search="handleSearch"
  >
    <template #shopId>
      <ElSelect
        v-model="formData.shopId"
        placeholder="请选择店铺"
        clearable
        filterable
        style="width: 100%"
      >
        <ElOption v-for="item in shopList" :key="item.id" :label="item.shopName" :value="item.id" />
      </ElSelect>
    </template>
    <template #statDateRange>
      <ElDatePicker
        v-model="statDateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 100%"
        @change="handleDateRangeChange"
      />
    </template>
  </ArtSearchBar>
</template>

<script setup lang="ts">
  import { fetchShopPage } from '@/api/shop'

  type ShopInfo = Api.Shop.ShopInfo

  interface Props {
    modelValue: Record<string, any>
  }

  interface Emits {
    (e: 'update:modelValue', value: Record<string, any>): void

    (e: 'search', params: Record<string, any>): void

    (e: 'reset'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const searchBarRef = ref()
  const shopList = ref<ShopInfo[]>([])
  const statDateRange = ref<[string, string] | null>(null)

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const rules = {}

  const loadShopList = async () => {
    try {
      const result = await fetchShopPage({ current: 1, size: 100 })
      shopList.value = result.records || []
    } catch (error) {
      console.error('加载店铺列表失败:', error)
      shopList.value = []
    }
  }

  onMounted(() => {
    loadShopList()
  })

  const formItems = computed(() => [
    {
      label: '店铺',
      key: 'shopId',
      type: 'slot'
    },
    {
      label: '统计日期',
      key: 'statDateRange',
      type: 'slot'
    }
  ])

  const handleDateRangeChange = (val: [string, string] | null) => {
    if (val && val.length === 2) {
      formData.value.statDateStart = val[0]
      formData.value.statDateEnd = val[1]
    } else {
      formData.value.statDateStart = undefined
      formData.value.statDateEnd = undefined
    }
  }

  const handleReset = () => {
    statDateRange.value = null
    formData.value.statDateStart = undefined
    formData.value.statDateEnd = undefined
    emit('reset')
  }

  const handleSearch = async () => {
    await searchBarRef.value.validate()
    emit('search', formData.value)
  }
</script>
