<template>
  <ArtSearchBar
    ref="searchBarRef"
    v-model="formData"
    :items="formItems"
    :rules="rules"
    @reset="handleReset"
    @search="handleSearch"
  >
    <template #productId>
      <ElSelect
        v-model="formData.productId"
        placeholder="请选择商品"
        clearable
        filterable
        style="width: 100%"
      >
        <ElOption
          v-for="item in productList"
          :key="item.id"
          :label="item.productName"
          :value="item.id"
        />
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
  import { fetchGetProductList } from '@/api/product'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'

  type ProductListItem = Api.Product.ProductListItem

  const userStore = useUserStore()

  const getCurrentRole = () => {
    const roles = userStore.getUserInfo.roles
    if (Array.isArray(roles)) {
      if (roles.includes(ROLE_CODE.FARMER)) {
        return ROLE_CODE.FARMER
      }
    }
    return undefined
  }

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
  const productList = ref<ProductListItem[]>([])
  const statDateRange = ref<[string, string] | null>(null)

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const rules = {}

  const loadProductList = async () => {
    try {
      const result = await fetchGetProductList({
        current: 1,
        size: 100,
        currentRole: getCurrentRole()
      })
      productList.value = result.records || []
    } catch (error) {
      console.error('加载商品列表失败:', error)
      productList.value = []
    }
  }

  onMounted(() => {
    loadProductList()
  })

  const formItems = computed(() => [
    {
      label: '商品',
      key: 'productId',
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
