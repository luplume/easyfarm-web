<template>
  <ArtSearchBar
    ref="searchBarRef"
    v-model="formData"
    :items="formItems"
    :rules="rules"
    @reset="handleReset"
    @search="handleSearch"
  >
    <template #categoryId>
      <ElTreeSelect
        v-model="formData.categoryId"
        :data="categoryTreeData"
        :props="{ label: 'categoryName', value: 'id', children: 'children' }"
        placeholder="请选择分类"
        clearable
        check-strictly
        :render-after-expand="false"
        style="width: 100%"
      />
    </template>
  </ArtSearchBar>
</template>

<script setup lang="ts">
  import { fetchGetCategoryTree } from '@/api/product'

  type CategoryListItem = Api.Product.CategoryListItem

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
  const categoryTreeData = ref<CategoryListItem[]>([])

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const rules = {}

  const statusOptions = ref([
    { label: '已上架', value: 1 },
    { label: '已下架', value: 0 }
  ])

  const loadCategoryTree = async () => {
    try {
      const data = await fetchGetCategoryTree()
      categoryTreeData.value = data || []
    } catch (error) {
      console.error('加载分类树失败:', error)
      categoryTreeData.value = []
    }
  }

  onMounted(() => {
    loadCategoryTree()
  })

  const formItems = computed(() => [
    {
      label: '商品编码',
      key: 'productCode',
      type: 'input',
      placeholder: '请输入商品编码',
      clearable: true
    },
    {
      label: '商品名称',
      key: 'productName',
      type: 'input',
      placeholder: '请输入商品名称',
      clearable: true
    },
    {
      label: '商品分类',
      key: 'categoryId',
      type: 'slot'
    },
    {
      label: '上架状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '请选择上架状态',
        options: statusOptions.value,
        clearable: true
      }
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
