<template>
  <ArtSearchBar
    ref="searchBarRef"
    v-model="formData"
    :items="formItems"
    :rules="rules"
    @reset="handleReset"
    @search="handleSearch"
  >
  </ArtSearchBar>
</template>

<script setup lang="ts">
  import { fetchGetCategoryTree } from '@/api/system-manage'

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
  const categoryOptions = ref<{ label: string; value: number }[]>([])

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const rules = {}

  const auditStatusOptions = ref([
    { label: '待审核', value: 0 },
    { label: '审核通过', value: 1 },
    { label: '审核拒绝', value: 2 }
  ])

  const loadCategoryOptions = async () => {
    try {
      const { data } = await fetchGetCategoryTree()
      categoryOptions.value = (data || []).map((item: any) => ({
        label: item.categoryName,
        value: item.id
      }))
    } catch (error) {
      console.error('加载分类选项失败:', error)
    }
  }

  onMounted(() => {
    loadCategoryOptions()
  })

  const formItems = computed(() => [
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
      type: 'select',
      props: {
        placeholder: '请选择分类',
        options: categoryOptions.value,
        clearable: true
      }
    },
    {
      label: '农户名称',
      key: 'farmerName',
      type: 'input',
      placeholder: '请输入农户名称',
      clearable: true
    },
    {
      label: '审核状态',
      key: 'auditStatus',
      type: 'select',
      props: {
        placeholder: '请选择审核状态',
        options: auditStatusOptions.value,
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
