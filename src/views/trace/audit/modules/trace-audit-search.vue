<template>
  <ElCard shadow="never">
    <ElForm :model="formData" inline>
      <ElFormItem label="溯源码">
        <ElInput
          v-model="formData.traceCode"
          placeholder="请输入溯源码"
          clearable
          style="width: 200px"
        />
      </ElFormItem>
      <ElFormItem label="商品名称">
        <ElInput
          v-model="formData.productName"
          placeholder="请输入商品名称"
          clearable
          style="width: 200px"
        />
      </ElFormItem>
      <ElFormItem label="农户">
        <ElInput
          v-model="formData.farmerName"
          placeholder="请输入农户名称"
          clearable
          style="width: 200px"
        />
      </ElFormItem>
      <ElFormItem label="审核状态">
        <ElSelect
          v-model="formData.auditStatus"
          placeholder="请选择审核状态"
          clearable
          style="width: 200px"
        >
          <ElOption label="待审核" :value="0" />
          <ElOption label="审核通过" :value="1" />
          <ElOption label="审核拒绝" :value="2" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem>
        <ElButton type="primary" @click="handleSearch">搜索</ElButton>
        <ElButton @click="handleReset">重置</ElButton>
      </ElFormItem>
    </ElForm>
  </ElCard>
</template>

<script setup lang="ts">
  defineOptions({ name: 'TraceAuditSearch' })

  interface Props {
    modelValue: {
      traceCode?: string
      productName?: string
      farmerName?: string
      auditStatus?: number
    }
  }

  interface Emits {
    (e: 'update:modelValue', value: Props['modelValue']): void

    (e: 'search'): void

    (e: 'reset'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const handleSearch = () => {
    emit('search')
  }

  const handleReset = () => {
    emit('reset')
  }
</script>
