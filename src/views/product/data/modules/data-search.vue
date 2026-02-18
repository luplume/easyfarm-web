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
  </ArtSearchBar>
</template>

<script setup lang="ts">
  import { fetchGetProductList } from '@/api/system-manage'

  type ProductListItem = Api.SystemManage.ProductListItem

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

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const rules = {}

  const loadProductList = async () => {
    try {
      const result = await fetchGetProductList({ current: 1, size: 1000 })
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
    }
  ])

  const handleReset = () => {
    emit('reset')
  }

  const handleSearch = async () => {
    await searchBarRef.value.validate()
    emit('search', formData.value)
  }
</script>
