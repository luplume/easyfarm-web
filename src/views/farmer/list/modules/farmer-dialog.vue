<template>
  <ElDialog v-model="dialogVisible" :title="dialogTitle" width="500px" destroy-on-close>
    <ElForm :model="formData" label-width="100px" :rules="rules" ref="formRef">
      <ElFormItem label="真实姓名" prop="realName">
        <ElInput v-model="formData.realName" placeholder="请输入真实姓名" />
      </ElFormItem>
      <ElFormItem label="身份证号" prop="idCard">
        <ElInput v-model="formData.idCard" placeholder="请输入身份证号" />
      </ElFormItem>
      <ElFormItem label="农场名称" prop="farmName">
        <ElInput v-model="formData.farmName" placeholder="请输入农场名称" />
      </ElFormItem>
      <ElFormItem label="农场地址" prop="farmAddress">
        <ElInput
          v-model="formData.farmAddress"
          placeholder="请输入农场地址"
          type="textarea"
          :rows="2"
        />
      </ElFormItem>
      <ElFormItem label="认证文件URL" prop="authFileUrl">
        <ElInput v-model="formData.authFileUrl" placeholder="请输入认证文件URL" />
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
    farmName: '',
    farmAddress: '',
    authFileUrl: '',
    authStatus: 0,
    authTime: '',
    createdTime: '',
    updatedTime: ''
  })

  const rules = ref({
    realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
    idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
    farmName: [{ required: true, message: '请输入农场名称', trigger: 'blur' }],
    farmAddress: [{ required: true, message: '请输入农场地址', trigger: 'blur' }]
  })

  // 监听 modelValue 变化
  watch(
    () => props.modelValue,
    (newValue) => {
      dialogVisible.value = newValue
    }
  )

  // 监听 farmerData 变化
  watch(
    () => props.farmerData,
    (newValue) => {
      if (newValue) {
        formData.value = { ...newValue }
      }
    },
    { deep: true, immediate: true }
  )

  // 监听 dialogVisible 变化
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
