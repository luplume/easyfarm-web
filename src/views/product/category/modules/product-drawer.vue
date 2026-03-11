<template>
  <ElDrawer
    v-model="visible"
    :title="drawerTitle"
    size="450px"
    :close-on-click-modal="true"
    @close="handleClose"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px" label-position="right">
      <ElFormItem label="分类名称" prop="categoryName">
        <ElInput v-model="form.categoryName" placeholder="请输入分类名称" />
      </ElFormItem>
      <ElFormItem label="父级分类" prop="parentId">
        <ElTreeSelect
          v-model="form.parentId"
          :data="categoryTreeData"
          :props="{ label: 'categoryName', value: 'id', children: 'children' }"
          placeholder="请选择父级分类（不选则为顶级分类）"
          clearable
          check-strictly
          :render-after-expand="false"
          style="width: 100%"
        />
      </ElFormItem>
      <ElFormItem label="排序" prop="sort">
        <ElInputNumber v-model="form.sort" :min="0" :max="999" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" @click="handleSubmit">保存</ElButton>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { fetchAddCategory, fetchUpdateCategory, fetchGetCategoryTree } from '@/api/product'

  type CategoryListItem = Api.Product.CategoryListItem

  interface Props {
    modelValue: boolean
    dialogType: 'add' | 'edit' | 'addChild'
    categoryData?: CategoryListItem
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    dialogType: 'add',
    categoryData: undefined
  })

  const emit = defineEmits<Emits>()

  const formRef = ref<FormInstance>()
  const categoryTreeData = ref<CategoryListItem[]>([])

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const drawerTitle = computed(() => {
    switch (props.dialogType) {
      case 'add':
        return '新增分类'
      case 'addChild':
        return '新增子分类'
      case 'edit':
        return '编辑分类'
      default:
        return '分类'
    }
  })

  const rules = reactive<FormRules>({
    categoryName: [
      { required: true, message: '请输入分类名称', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ]
  })

  const form = reactive({
    id: 0,
    categoryName: '',
    parentId: undefined as number | undefined,
    sort: 0
  })

  const loadCategoryTree = async () => {
    try {
      const data = await fetchGetCategoryTree()
      categoryTreeData.value = data || []
    } catch (error) {
      console.error('加载分类树失败:', error)
      categoryTreeData.value = []
    }
  }

  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal) {
        loadCategoryTree()
        initForm()
      }
    }
  )

  watch(
    () => props.categoryData,
    (newData) => {
      if (newData && props.modelValue) initForm()
    },
    { deep: true }
  )

  const initForm = () => {
    if (props.dialogType === 'edit' && props.categoryData) {
      Object.assign(form, {
        id: props.categoryData.id,
        categoryName: props.categoryData.categoryName,
        parentId: props.categoryData.parentId || undefined,
        sort: props.categoryData.sort
      })
    } else if (props.dialogType === 'addChild' && props.categoryData) {
      Object.assign(form, {
        id: 0,
        categoryName: '',
        parentId: props.categoryData.id,
        sort: 0
      })
    } else {
      Object.assign(form, {
        id: 0,
        categoryName: '',
        parentId: undefined,
        sort: 0
      })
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

      const submitData = {
        ...form,
        parentId: form.parentId ?? 0
      }

      if (props.dialogType === 'add' || props.dialogType === 'addChild') {
        await fetchAddCategory(submitData as any)
        ElMessage.success('新增成功')
      } else {
        await fetchUpdateCategory(form.id, submitData as any)
        ElMessage.success('修改成功')
      }

      emit('success')
      handleClose()
    } catch (error) {
      console.log('表单验证失败:', error)
    }
  }
</script>
