<template>
  <ElDialog
    v-model="visible"
    :title="dialogType === 'add' ? '新增店铺数据' : '编辑店铺数据'"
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
      <ElFormItem label="店铺" prop="shopId">
        <ElSelect
          v-model="form.shopId"
          placeholder="请选择店铺"
          clearable
          filterable
          style="width: 100%"
        >
          <ElOption
            v-for="item in shopList"
            :key="item.id"
            :label="item.shopName"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="订单数" prop="orderCount">
        <ElInputNumber v-model="form.orderCount" :min="0" style="width: 100%" />
      </ElFormItem>
      <ElFormItem label="销售额" prop="salesAmount">
        <ElInputNumber v-model="form.salesAmount" :min="0" :precision="2" style="width: 100%" />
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
  import { fetchAddShopData, fetchUpdateShopData, fetchShopPage } from '@/api/shop'

  type ShopDataItem = Api.Shop.ShopDataItem
  type ShopInfo = Api.Shop.ShopInfo

  interface Props {
    modelValue: boolean
    dialogType: 'add' | 'edit'
    dataItem?: ShopDataItem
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
  const shopList = ref<ShopInfo[]>([])

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const rules = reactive<FormRules>({
    statDate: [{ required: true, message: '请选择统计日期', trigger: 'change' }],
    shopId: [{ required: true, message: '请选择店铺', trigger: 'change' }],
    orderCount: [{ required: true, message: '请输入订单数', trigger: 'blur' }],
    salesAmount: [{ required: true, message: '请输入销售额', trigger: 'blur' }]
  })

  const form = reactive({
    id: 0,
    statDate: '',
    shopId: undefined as number | undefined,
    orderCount: 0,
    salesAmount: 0
  })

  const loadShopList = async () => {
    try {
      const result = await fetchShopPage({ current: 1, size: 100 })
      shopList.value = result.records || []
    } catch (error) {
      console.error('加载店铺列表失败:', error)
      shopList.value = []
    }
  }

  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal) {
        loadShopList()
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
        shopId: props.dataItem.shopId,
        orderCount: props.dataItem.orderCount,
        salesAmount: props.dataItem.salesAmount
      })
    } else {
      Object.assign(form, {
        id: 0,
        statDate: '',
        shopId: undefined,
        orderCount: 0,
        salesAmount: 0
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
        const addParams: Api.Shop.ShopDataCreateParams = {
          statDate: form.statDate,
          shopId: form.shopId!,
          orderCount: form.orderCount,
          salesAmount: form.salesAmount
        }
        await fetchAddShopData(addParams)
        ElMessage.success('新增成功')
      } else {
        const updateParams: Api.Shop.ShopDataUpdateParams = {
          statDate: form.statDate,
          shopId: form.shopId,
          orderCount: form.orderCount,
          salesAmount: form.salesAmount
        }
        await fetchUpdateShopData(form.id, updateParams)
        ElMessage.success('修改成功')
      }

      emit('success')
      handleClose()
    } catch (error) {
      console.log('表单验证失败:', error)
    }
  }
</script>
