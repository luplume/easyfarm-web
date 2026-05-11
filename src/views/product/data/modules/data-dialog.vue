<template>
  <ElDialog
    v-model="visible"
    :title="dialogType === 'add' ? '新增商品数据' : '编辑商品数据'"
    width="30%"
    align-center
    @close="handleClose"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="120px">
      <ElFormItem label="统计日期" prop="statDate">
        <ElDatePicker
          v-model="form.statDate"
          type="date"
          placeholder="请选择统计日期"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </ElFormItem>
      <ElFormItem label="商品" prop="productId">
        <ElSelect
          v-model="form.productId"
          placeholder="请选择商品"
          clearable
          filterable
          style="width: 100%"
        >
          <ElOption
            v-for="item in productList"
            :key="item.id"
            :label="item.productName"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="销量" prop="salesVolume">
        <ElInputNumber v-model="form.salesVolume" :min="0" style="width: 100%" />
      </ElFormItem>
      <ElFormItem label="浏览量" prop="pageViews">
        <ElInputNumber v-model="form.pageViews" :min="0" style="width: 100%" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" @click="handleSubmit">提交</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { fetchAddProductData, fetchUpdateProductData, fetchGetProductList } from '@/api/product'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'

  type ProductDataItem = Api.Product.ProductDataItem
  type ProductListItem = Api.Product.ProductListItem

  const userStore = useUserStore()

  const getCurrentRole = () => {
    const roles = userStore.getUserInfo.roles
    if (Array.isArray(roles)) {
      if (roles.includes(ROLE_CODE.FARMER)) {
        return ROLE_CODE.FARMER
      }
    }
    return undefined
  }

  interface Props {
    modelValue: boolean
    dialogType: 'add' | 'edit'
    dataItem?: ProductDataItem
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    dialogType: 'add',
    dataItem: undefined
  })

  const emit = defineEmits<Emits>()

  const formRef = ref<FormInstance>()
  const productList = ref<ProductListItem[]>([])

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const rules = reactive<FormRules>({
    statDate: [{ required: true, message: '请选择统计日期', trigger: 'change' }],
    productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
    salesVolume: [{ required: true, message: '请输入销量', trigger: 'blur' }],
    pageViews: [{ required: true, message: '请输入浏览量', trigger: 'blur' }]
  })

  const form = reactive({
    id: 0,
    statDate: '',
    productId: undefined as number | undefined,
    salesVolume: 0,
    pageViews: 0
  })

  const loadProductList = async () => {
    try {
      const result = await fetchGetProductList({
        current: 1,
        size: 100,
        currentRole: getCurrentRole()
      })
      productList.value = result.records || []
    } catch (error) {
      console.error('加载商品列表失败:', error)
      productList.value = []
    }
  }

  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal) {
        loadProductList()
        initForm()
      }
    }
  )

  watch(
    () => props.dataItem,
    (newData) => {
      if (newData && props.modelValue) initForm()
    },
    { deep: true }
  )

  const initForm = () => {
    if (props.dialogType === 'edit' && props.dataItem) {
      Object.assign(form, {
        id: props.dataItem.id,
        statDate: props.dataItem.statDate,
        productId: props.dataItem.productId,
        salesVolume: props.dataItem.salesVolume,
        pageViews: props.dataItem.pageViews
      })
    } else {
      Object.assign(form, {
        id: 0,
        statDate: '',
        productId: undefined,
        salesVolume: 0,
        pageViews: 0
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

      if (props.dialogType === 'add') {
        const addParams: Api.Product.ProductDataAddParams = {
          statDate: form.statDate,
          productId: form.productId!,
          salesVolume: form.salesVolume,
          pageViews: form.pageViews
        }
        await fetchAddProductData(addParams)
        ElMessage.success('新增成功')
      } else {
        const updateParams: Api.Product.ProductDataUpdateParams = {
          statDate: form.statDate,
          productId: form.productId,
          salesVolume: form.salesVolume,
          pageViews: form.pageViews
        }
        await fetchUpdateProductData(form.id, updateParams)
        ElMessage.success('修改成功')
      }

      emit('success')
      handleClose()
    } catch (error) {
      console.log('表单验证失败:', error)
    }
  }
</script>
