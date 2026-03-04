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
    { label: '待审核', value: 1 },
    { label: '认证失败', value: 3 }
  ])

  const formItems = computed(() => [
    {
      label: '真实姓名',
      key: 'realName',
      type: 'input',
      placeholder: '请输入真实姓名',
      clearable: true
    },
    {
      label: '身份证号',
      key: 'idCard',
      type: 'input',
      placeholder: '请输入身份证号',
      clearable: true
    },
    {
      label: '地址',
      key: 'address',
      type: 'input',
      placeholder: '请输入地址(省/市/区/详细地址)',
      clearable: true
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '请选择状态',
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
