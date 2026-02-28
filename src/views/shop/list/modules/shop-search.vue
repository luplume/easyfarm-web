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

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const rules = {}

  const statusOptions = ref([
    { label: '营业中', value: 1 },
    { label: '休息中', value: 0 }
  ])

  const formItems = computed(() => [
    {
      label: '店铺名称',
      key: 'shopName',
      type: 'input',
      placeholder: '请输入店铺名称',
      clearable: true
    },
    {
      label: '农户名称',
      key: 'farmerName',
      type: 'input',
      placeholder: '请输入农户名称',
      clearable: true
    },
    {
      label: '店铺状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '请选择店铺状态',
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
