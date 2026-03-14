<template>
  <ElDrawer v-model="drawerVisible" title="修改邮箱" size="400px" @close="handleClose">
    <ElForm
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="auto"
      label-position="right"
    >
      <ElFormItem label="邮箱" prop="email">
        <ElInput v-model="formData.email" placeholder="请输入新邮箱" />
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

  defineOptions({ name: 'EmailDrawer' })

  interface Props {
    visible: boolean
    email: string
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
    email: ''
  })

  const rules: FormRules = {
    email: [
      { required: true, message: '请输入邮箱', trigger: 'blur' },
      { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
    ]
  }

  watch(
    () => props.visible,
    (val) => {
      if (val) {
        formData.email = props.email || ''
      }
    }
  )

  const handleSubmit = async (): Promise<void> => {
    if (!formRef.value) return

    try {
      const valid = await formRef.value.validate()
      if (!valid) return

      loading.value = true

      await fetchUpdateCurrentUser({ email: formData.email })

      ElMessage.success('修改成功')
      emit('success')
      handleClose()
    } catch (error) {
      console.error('修改邮箱失败:', error)
    } finally {
      loading.value = false
    }
  }

  const handleClose = (): void => {
    formRef.value?.resetFields()
    drawerVisible.value = false
  }
</script>
