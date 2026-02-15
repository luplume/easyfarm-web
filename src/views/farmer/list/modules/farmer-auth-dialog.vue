<template>
  <ElDialog v-model="dialogVisible" :title="dialogTitle" width="500px" destroy-on-close>
    <ElForm :model="formData" label-width="100px" :rules="rules" ref="formRef">
      <ElFormItem label="真实姓名" prop="realName">
        <ElInput v-model="formData.realName" placeholder="请输入真实姓名" :disabled="isAuditMode" />
      </ElFormItem>
      <ElFormItem label="身份证号" prop="idCard">
        <ElInput v-model="formData.idCard" placeholder="请输入身份证号" :disabled="isAuditMode" />
      </ElFormItem>
      <ElFormItem label="农场名称" prop="farmName">
        <ElInput v-model="formData.farmName" placeholder="请输入农场名称" :disabled="isAuditMode" />
      </ElFormItem>
      <ElFormItem label="农场地址" prop="farmAddress">
        <ElInput
          v-model="formData.farmAddress"
          placeholder="请输入农场地址"
          type="textarea"
          :rows="2"
          :disabled="isAuditMode"
        />
      </ElFormItem>
      <ElFormItem label="认证文件URL" prop="authFileUrl">
        <ElInput
          v-model="formData.authFileUrl"
          placeholder="请输入认证文件URL"
          :disabled="isAuditMode"
        />
      </ElFormItem>
      <ElFormItem label="审核结果" prop="authStatus" v-if="isAuditMode">
        <ElSelect v-model="authStatus" placeholder="请选择审核结果">
          <ElOption label="通过" value="2" />
          <ElOption label="不通过" value="3" />
        </ElSelect>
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
  import { fetchSubmitFarmerAuth, fetchAuditFarmerAuth } from '@/api/system-manage'

  defineOptions({ name: 'FarmerAuthDialog' })

  const props = defineProps<{
    modelValue: boolean
    farmerData?: Api.SystemManage.FarmerItem
  }>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }>()

  const dialogVisible = ref(props.modelValue)
  const formRef = ref()
  const authStatus = ref() // 默认空状态
  const isAuditMode = ref(false) // 是否为审核模式

  const dialogTitle = computed(() => {
    return isAuditMode.value ? '审核农户认证' : '提交农户认证'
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

  const rules = computed(() => {
    if (isAuditMode.value) {
      // 审核模式下只验证认证状态
      return {
        authStatus: [{ required: true, message: '请选择认证状态', trigger: 'change' }]
      }
    } else {
      // 提交认证模式下验证所有字段
      return {
        realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
        idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
        farmName: [{ required: true, message: '请输入农场名称', trigger: 'blur' }],
        farmAddress: [{ required: true, message: '请输入农场地址', trigger: 'blur' }],
        authFileUrl: [{ required: true, message: '请输入认证文件URL', trigger: 'blur' }]
      }
    }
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
        // 当传入农户数据时，进入审核模式
        isAuditMode.value = true
        // 审核模式下不获取原有状态，保持空状态
        authStatus.value = ''
      } else {
        // 未传入农户数据时，为提交认证模式
        isAuditMode.value = false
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
      if (isAuditMode.value) {
        // 审核模式下直接验证审核结果
        if (!authStatus.value) {
          ElMessage.error('请选择审核结果')
          return
        }

        // 审核模式
        await fetchAuditFarmerAuth(formData.value.id, Number(authStatus.value))
        ElMessage.success('审核成功')
      } else {
        // 提交认证模式下验证所有字段
        await formRef.value.validate()
        await fetchSubmitFarmerAuth(formData.value)
        ElMessage.success('认证申请提交成功，等待审核')
      }

      dialogVisible.value = false
      emit('success')
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('操作失败，请稍后重试')
    }
  }
</script>
