<template>
  <ElDialog
    v-model="visible"
    title="商品审核"
    width="600px"
    align-center
    @close="handleClose"
  >
    <ElDescriptions :column="2" border>
      <ElDescriptionsItem label="商品名称">{{ productData?.productName }}</ElDescriptionsItem>
      <ElDescriptionsItem label="商品分类">{{ productData?.categoryName }}</ElDescriptionsItem>
      <ElDescriptionsItem label="农户名称">{{ productData?.farmerName }}</ElDescriptionsItem>
      <ElDescriptionsItem label="商品价格">¥{{ productData?.price }}/{{ productData?.unit }}</ElDescriptionsItem>
      <ElDescriptionsItem label="库存数量">{{ productData?.stock }}</ElDescriptionsItem>
      <ElDescriptionsItem label="创建时间">{{ productData?.createdTime }}</ElDescriptionsItem>
      <ElDescriptionsItem label="商品描述" :span="2">{{ productData?.description || '暂无描述' }}</ElDescriptionsItem>
      <ElDescriptionsItem label="商品图片" :span="2">
        <ElImage
          v-if="productData?.imageUrl"
          :src="productData.imageUrl"
          :preview-src-list="[productData.imageUrl]"
          style="width: 100px; height: 100px"
          fit="cover"
        />
        <span v-else>暂无图片</span>
      </ElDescriptionsItem>
    </ElDescriptions>

    <ElDivider />

    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
      <ElFormItem label="审核结果" prop="auditStatus">
        <ElRadioGroup v-model="form.auditStatus">
          <ElRadio :value="1">通过</ElRadio>
          <ElRadio :value="2">拒绝</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="审核备注" prop="auditRemark">
        <ElInput
          v-model="form.auditRemark"
          type="textarea"
          :rows="3"
          placeholder="请输入审核备注（拒绝时必填）"
        />
      </ElFormItem>
    </ElForm>

    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" @click="handleSubmit">提交审核</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { fetchAuditProduct } from '@/api/system-manage'

  type ProductListItem = Api.SystemManage.ProductListItem

  interface Props {
    modelValue: boolean
    productData?: ProductListItem
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    productData: undefined
  })

  const emit = defineEmits<Emits>()

  const formRef = ref<FormInstance>()

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const rules = computed<FormRules>(() => ({
    auditStatus: [{ required: true, message: '请选择审核结果', trigger: 'change' }],
    auditRemark: [
      {
        required: form.auditStatus === 2,
        message: '拒绝时请填写审核备注',
        trigger: 'blur'
      }
    ]
  }))

  const form = reactive({
    id: 0,
    auditStatus: 1,
    auditRemark: ''
  })

  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal) initForm()
    }
  )

  watch(
    () => props.productData,
    (newData) => {
      if (newData && props.modelValue) initForm()
    },
    { deep: true }
  )

  const initForm = () => {
    if (props.productData) {
      form.id = props.productData.id
      form.auditStatus = 1
      form.auditRemark = ''
    }
  }

  const handleClose = () => {
    visible.value = false
    formRef.value?.resetFields()
  }

  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()
      await fetchAuditProduct(form)
      ElMessage.success('审核成功')
      emit('success')
      handleClose()
    } catch (error) {
      console.log('表单验证失败:', error)
    }
  }
</script>
