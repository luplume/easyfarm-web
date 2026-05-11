<template>
  <ElForm :model="modelValue" inline @submit.prevent="handleSearch">
    <ElFormItem label="溯源码">
      <ElInput
        v-model="modelValue.traceCode"
        placeholder="请输入溯源码"
        clearable
        style="width: 200px"
        @keyup.enter="handleSearch"
      />
    </ElFormItem>

    <ElFormItem label="商品名称">
      <ElInput
        v-model="modelValue.productName"
        placeholder="请输入商品名称"
        clearable
        style="width: 200px"
        @keyup.enter="handleSearch"
      />
    </ElFormItem>

    <ElFormItem label="审核状态">
      <ElSelect
        v-model="modelValue.auditStatus"
        placeholder="请选择审核状态"
        clearable
        style="width: 150px"
        @change="handleSearch"
      >
        <ElOption label="待审核" :value="0" />
        <ElOption label="审核通过" :value="1" />
        <ElOption label="审核拒绝" :value="2" />
      </ElSelect>
    </ElFormItem>

    <ElFormItem label="状态">
      <ElSelect
        v-model="modelValue.status"
        placeholder="请选择状态"
        clearable
        style="width: 150px"
        @change="handleSearch"
      >
        <ElOption label="未发布" :value="0" />
        <ElOption label="已发布" :value="1" />
        <ElOption label="已下架" :value="2" />
      </ElSelect>
    </ElFormItem>

    <ElFormItem>
      <ElButton type="primary" @click="handleSearch">搜索</ElButton>
      <ElButton @click="handleReset">重置</ElButton>
    </ElFormItem>
  </ElForm>
</template>

<script setup lang="ts">
  defineOptions({ name: 'TraceSearch' })

  interface Props {
    modelValue: {
      traceCode?: string
      productName?: string
      status?: number
      auditStatus?: number
    }
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    search: [params: any]
    reset: []
  }>()

  const handleSearch = () => {
    emit('search', { ...props.modelValue })
  }

  const handleReset = () => {
    emit('reset')
  }
</script>
