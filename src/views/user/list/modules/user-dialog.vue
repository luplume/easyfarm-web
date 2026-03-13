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
          <!-- 管理员组 -->
          <ElOptionGroup label="管理员">
            <ElOption
              v-for="role in roleList.filter(
                (r) => r.id === ROLE_ID.SUPER_ADMIN || r.id === ROLE_ID.ADMIN
              )"
              :key="role.id"
              :value="role.id"
              :label="role.roleName"
            />
          </ElOptionGroup>
          <!-- 普通用户组 -->
          <ElOptionGroup label="普通用户">
            <ElOption
              v-for="role in roleList.filter(
                (r) => r.id === ROLE_ID.CONSUMER || r.id === ROLE_ID.FARMER
              )"
              :key="role.id"
              :value="role.id"
              :label="role.roleName"
            />
          </ElOptionGroup>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="状态" prop="status">
        <ElSwitch v-model="form.status" :active-value="1" :inactive-value="0" />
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
  import { fetchAddUser, fetchUpdateUser } from '@/api/user'
  import { fetchGetRoleList } from '@/api/system-manage'
  import { ROLE_ID } from '@utils/constants'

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

  // 表单数据
  const form = reactive({
    username: '',
    phone: '',
    gender: '男',
    roleIds: [] as number[],
    status: '1'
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
    roleIds: [{ required: true, message: '请选择角色', trigger: 'blur' }]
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
        isEdit && row ? (Array.isArray(row.roles) ? row.roles.map((role) => role.id) : []) : [],
      status: isEdit && row ? row.status || '1' : '1'
    })
  }

  /**
   * 监听角色选择变化
   * 实现选择农户时自动添加消费者角色，选择其他角色时只能选择一个
   */
  watch(
    () => form.roleIds,
    (newVal = []) => {
      if (newVal.length === 0) return

      // 检查是否选择了其他角色（非农户和消费者）
      const otherRoles = newVal.filter((id) => id !== ROLE_ID.FARMER && id !== ROLE_ID.CONSUMER)
      // 检查是否选择了农户角色
      const hasFarmer = newVal.includes(ROLE_ID.FARMER)
      // 检查是否选择了消费者角色
      const hasConsumer = newVal.includes(ROLE_ID.CONSUMER)

      let finalRoles: number[] = []

      if (otherRoles.length > 0) {
        // 如果选择了其他角色，只保留最新选择的角色
        finalRoles = [newVal[newVal.length - 1]]
      } else if (hasFarmer) {
        // 选择了农户角色，确保同时选择消费者角色
        finalRoles = [ROLE_ID.CONSUMER, ROLE_ID.FARMER]
      } else if (hasConsumer) {
        // 只选择了消费者角色
        finalRoles = [ROLE_ID.CONSUMER]
      }

      // 数组比较方法
      const isSame =
        finalRoles.length === form.roleIds.length &&
        finalRoles.every((role, index) => role === form.roleIds[index])

      if (!isSame) {
        nextTick(() => {
          form.roleIds = finalRoles
        })
      }
    },
    { deep: true }
  )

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
            await fetchUpdateUser(
              props.userData?.id as number,
              {
                ...form
              } as any
            )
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
