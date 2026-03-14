<template>
  <ElDrawer v-model="drawerVisible" title="修改密码" size="400px" @close="handleClose">
    <ElForm
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="auto"
      label-position="right"
    >
      <ElFormItem label="当前密码" prop="oldPassword">
        <ElInput
          v-model="formData.oldPassword"
          type="password"
          placeholder="请输入当前密码"
          show-password
          autocomplete="off"
        />
      </ElFormItem>
      <ElFormItem label="新密码" prop="newPassword">
        <ElInput
          v-model="formData.newPassword"
          type="password"
          placeholder="请输入新密码"
          show-password
          autocomplete="off"
        />
      </ElFormItem>
      <ElFormItem label="确认密码" prop="confirmPassword">
        <ElInput
          v-model="formData.confirmPassword"
          type="password"
          placeholder="请再次输入新密码"
          show-password
          autocomplete="off"
        />
      </ElFormItem>
    </ElForm>

    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" :loading="loading" @click="handleSubmit" v-ripple> 确定 </ElButton>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { fetchChangePassword } from '@/api/user'
  import type { FormInstance, FormRules } from 'element-plus'

  defineOptions({ name: 'PasswordDrawer' })

  interface Props {
    visible: boolean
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
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const validateConfirmPassword = (_rule: any, value: string, callback: any) => {
    if (value !== formData.newPassword) {
      callback(new Error('两次输入的密码不一致'))
    } else {
      callback()
    }
  }

  const rules: FormRules = {
    oldPassword: [
      { required: true, message: '请输入当前密码', trigger: 'blur' },
      { min: 6, max: 20, message: '密码长度为6-20个字符', trigger: 'blur' }
    ],
    newPassword: [
      { required: true, message: '请输入新密码', trigger: 'blur' },
      { min: 6, max: 20, message: '密码长度为6-20个字符', trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: '请再次输入新密码', trigger: 'blur' },
      { validator: validateConfirmPassword, trigger: 'blur' }
    ]
  }

  const handleSubmit = async (): Promise<void> => {
    if (!formRef.value) return

    try {
      const valid = await formRef.value.validate()
      if (!valid) return

      loading.value = true

      await fetchChangePassword({
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword
      })

      ElMessage.success('修改成功')
      emit('success')
      handleClose()
    } catch (error) {
      console.error('修改密码失败:', error)
    } finally {
      loading.value = false
    }
  }

  const handleClose = (): void => {
    formRef.value?.resetFields()
    drawerVisible.value = false
  }
</script>
