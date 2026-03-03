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

  /**
   * 表单数据双向绑定
   */
  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  /**
   * 表单校验规则
   */
  const rules = {}

  /**
   * 状态选项
   */
  const statusOptions = ref([
    { label: '未认证', value: 0 },
    { label: '审核中', value: 1 },
    { label: '已认证', value: 2 },
    { label: '认证失败', value: 3 },
    { label: '禁用', value: 4 }
  ])

  /**
   * 搜索表单配置项
   */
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
      label: '省份',
      key: 'province',
      type: 'input',
      placeholder: '请输入省份',
      clearable: true
    },
    {
      label: '城市',
      key: 'city',
      type: 'input',
      placeholder: '请输入城市',
      clearable: true
    },
    {
      label: '区/县',
      key: 'district',
      type: 'input',
      placeholder: '请输入区/县',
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

  /**
   * 处理重置事件
   */
  const handleReset = () => {
    emit('reset')
  }

  /**
   * 处理搜索事件
   * 验证表单后触发搜索
   */
  const handleSearch = async () => {
    await searchBarRef.value.validate()
    emit('search', formData.value)
  }
</script>
