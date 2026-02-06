<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加用户' : '编辑用户'"
    width="30%"
    align-center
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="80px">
      <ElFormItem label="用户名" prop="username">
        <ElInput v-model="form.username" placeholder="请输入用户名" />
      </ElFormItem>
      <ElFormItem label="手机号" prop="phone">
        <ElInput v-model="form.phone" placeholder="请输入手机号" />
      </ElFormItem>
      <ElFormItem label="性别" prop="gender">
        <ElSelect v-model="form.gender">
          <ElOption label="男" value="男" />
          <ElOption label="女" value="女" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="角色" prop="roleIds">
        <ElSelect v-model="form.roleIds" multiple>
          <ElOption
            v-for="role in roleList"
            :key="role.id"
            :value="role.id"
            :label="role.roleName"
            :disabled="role.id === CONSUMER_ID"
          />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="handleSubmit">提交</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { ElMessage } from 'element-plus'
  import { fetchAddUser, fetchGetRoleList, fetchUpdateUser } from '@/api/system-manage'

  interface Props {
    visible: boolean
    type: string
    userData?: Partial<Api.SystemManage.UserListItem>
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  // 角色列表数据
  const roleList = ref<Api.SystemManage.RoleListItem[]>([])

  // 对话框显示控制
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  // 获取角色列表
  const fetchRoleOptions = async () => {
    try {
      const response = await fetchGetRoleList({ current: 1, size: 100 })
      if (response?.records && Array.isArray(response.records)) {
        roleList.value = response.records
      }
    } catch (error) {
      console.error('获取角色列表失败:', error)
      ElMessage.error('获取角色列表失败')
    }
  }

  const dialogType = computed(() => props.type)

  // 表单实例
  const formRef = ref<FormInstance>()

  // 消费者角色ID
  const SUPER_ID = 1
  const ADMIN_ID = 2
  const CONSUMER_ID = 3
  const FARMER_ID = 4

  // 表单数据
  const form = reactive({
    username: '',
    phone: '',
    gender: '男',
    roleIds: [] as number[]
  })

  // 表单验证规则
  const rules: FormRules = {
    username: [
      { required: true, message: '请输入用户名', trigger: 'blur' },
      { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    phone: [
      { required: true, message: '请输入手机号', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
    ],
    gender: [{ required: true, message: '请选择性别', trigger: 'blur' }],
    roleIds: [{ required: false, message: '请选择角色', trigger: 'blur' }]
  }

  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.userData
    const row = props.userData

    Object.assign(form, {
      username: isEdit && row ? row.username || '' : '',
      phone: isEdit && row ? row.phone || '' : '',
      gender: isEdit && row ? row.gender || '男' : '男',
      roleIds:
        isEdit && row
          ? Array.isArray(row.roles)
            ? row.roles.map((role) => role.id)
            : []
          : [CONSUMER_ID]
    })
  }

  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.type, props.userData],
    ([visible]) => {
      if (visible) {
        fetchRoleOptions()
        initFormData()
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    },
    { immediate: true }
  )

  /**
   * 监听角色选择变化
   * 默认选择消费者，当选择管理员时清除消费者
   */
  watch(
    () => [...form.roleIds],
    (newRoleIds) => {
      // 检查是否选择了超级管理员或普通管理员
      const hasAdminRole = newRoleIds.some((roleId) => roleId === SUPER_ID || roleId === ADMIN_ID)

      if (hasAdminRole) {
        // 如果选择了管理员角色，自动移除消费者角色
        const index = newRoleIds.indexOf(CONSUMER_ID)
        if (index > -1) {
          form.roleIds = newRoleIds.filter(
            (roleId) => roleId !== CONSUMER_ID && roleId !== FARMER_ID
          )
        }
      } else if (newRoleIds.length === 0) {
        // 如果没有选择任何角色，自动恢复消费者角色
        form.roleIds = [CONSUMER_ID]
      }
    }
  )

  /**
   * 提交表单
   * 验证通过后触发提交事件
   */
  const handleSubmit = async () => {
    if (!formRef.value) return

    await formRef.value.validate(async (valid) => {
      if (valid) {
        try {
          if (dialogType.value === 'add') {
            await fetchAddUser(form as any)
            ElMessage.success('添加成功')
          } else {
            // 编辑用户
            await fetchUpdateUser({
              ...form,
              id: props.userData?.id
            } as any)
            ElMessage.success('更新成功')
          }

          dialogVisible.value = false
          emit('submit')
        } catch (error) {
          console.error('提交失败:', error)
          ElMessage.error(dialogType.value === 'add' ? '添加失败' : '更新失败')
        }
      }
    })
  }
</script>
