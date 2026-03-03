<template>
  <ElDialog v-model="dialogVisible" :title="dialogTitle" width="500px" destroy-on-close>
    <ElForm :model="formData" label-width="100px" :rules="rules" ref="formRef">
      <ElFormItem label="真实姓名" prop="realName">
        <ElInput v-model="formData.realName" placeholder="请输入真实姓名" />
      </ElFormItem>
      <ElFormItem label="身份证号" prop="idCard">
        <ElInput v-model="formData.idCard" placeholder="请输入身份证号" />
      </ElFormItem>
      <ElFormItem label="省份" prop="province">
        <ElInput v-model="formData.province" placeholder="请输入省份" />
      </ElFormItem>
      <ElFormItem label="城市" prop="city">
        <ElInput v-model="formData.city" placeholder="请输入城市" />
      </ElFormItem>
      <ElFormItem label="区/县" prop="district">
        <ElInput v-model="formData.district" placeholder="请输入区/县" />
      </ElFormItem>
      <ElFormItem label="详细地址" prop="detailAddress">
        <ElInput
          v-model="formData.detailAddress"
          placeholder="请输入详细地址"
          type="textarea"
          :rows="2"
        />
      </ElFormItem>
      <ElFormItem label="认证图片" prop="certificationImage">
        <ElInput v-model="formData.certificationImage" placeholder="请输入认证图片URL" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <span class="dialog-footer">
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="handleSubmit">确定</ElButton>
      </span>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { fetchAddFarmer, fetchUpdateFarmer } from '@/api/system-manage'

  defineOptions({ name: 'FarmerDialog' })

  const props = defineProps<{
    modelValue: boolean
    dialogType: 'add' | 'edit'
    farmerData?: Api.SystemManage.FarmerItem
  }>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }>()

  const dialogVisible = ref(props.modelValue)
  const formRef = ref()

  const dialogTitle = computed(() => {
    return props.dialogType === 'add' ? '新增农户' : '编辑农户'
  })

  const formData = ref<Api.SystemManage.FarmerItem>({
    id: 0,
    userId: 0,
    realName: '',
    idCard: '',
    province: '',
    city: '',
    district: '',
    detailAddress: '',
    certificationImage: '',
    status: 0,
    authTime: '',
    createdTime: '',
    updatedTime: ''
  })

  const rules = ref({
    realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
    idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
    province: [{ required: true, message: '请输入省份', trigger: 'blur' }],
    city: [{ required: true, message: '请输入城市', trigger: 'blur' }],
    district: [{ required: true, message: '请输入区/县', trigger: 'blur' }],
    detailAddress: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
  })

  watch(
    () => props.modelValue,
    (newValue) => {
      dialogVisible.value = newValue
    }
  )

  watch(
    () => props.farmerData,
    (newValue) => {
      if (newValue) {
        formData.value = { ...newValue }
      }
    },
    { deep: true, immediate: true }
  )

  watch(dialogVisible, (newValue) => {
    emit('update:modelValue', newValue)
  })

  /**
   * 提交表单
   */
  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()

      if (props.dialogType === 'add') {
        await fetchAddFarmer(formData.value)
        ElMessage.success('新增成功')
      } else {
        await fetchUpdateFarmer(formData.value)
        ElMessage.success('更新成功')
      }

      dialogVisible.value = false
      emit('success')
    } catch (error) {
      console.error('提交失败:', error)
    }
  }
</script>
