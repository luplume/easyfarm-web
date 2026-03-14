<template>
  <ElDrawer v-model="drawerVisible" title="修改手机号" size="400px" @close="handleClose">
    <ElForm
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="auto"
      label-position="right"
    >
      <ElFormItem label="手机号" prop="phone">
        <ElInput v-model="formData.phone" placeholder="请输入新手机号" />
      </ElFormItem>
    </ElForm>

    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" :loading="loading" @click="handleSubmit" v-ripple> 确定 </ElButton>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { fetchUpdateCurrentUser } from '@/api/user'
  import type { FormInstance, FormRules } from 'element-plus'

  defineOptions({ name: 'PhoneDrawer' })

  interface Props {
    visible: boolean
    phone: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    success: []
  }>()

  const drawerVisible = computed({
    get: () => props.visible,
    set: (val) => emit('update:visible', val)
  })

  const formRef = ref<FormInstance>()
  const loading = ref(false)

  const formData = reactive({
    phone: ''
  })

  const rules: FormRules = {
    phone: [
      { required: true, message: '请输入手机号', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
    ]
  }

  watch(
    () => props.visible,
    (val) => {
      if (val) {
        formData.phone = props.phone || ''
      }
    }
  )

  const handleSubmit = async (): Promise<void> => {
    if (!formRef.value) return

    try {
      const valid = await formRef.value.validate()
      if (!valid) return

      loading.value = true

      await fetchUpdateCurrentUser({ phone: formData.phone })

      ElMessage.success('修改成功')
      emit('success')
      handleClose()
    } catch (error) {
      console.error('修改手机号失败:', error)
    } finally {
      loading.value = false
    }
  }

  const handleClose = (): void => {
    formRef.value?.resetFields()
    drawerVisible.value = false
  }
</script>
