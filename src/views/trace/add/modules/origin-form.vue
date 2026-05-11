<template>
  <div class="origin-form">
    <ElCard shadow="never" class="form-section">
      <template #header>
        <div class="card-header">
          <span class="title">商品信息</span>
          <ElButton
            type="primary"
            size="small"
            @click="showProductSelect = true"
            v-if="!selectedProduct"
          >
            选择商品
          </ElButton>
          <ElButton size="small" @click="showProductSelect = true" v-else> 更换商品</ElButton>
        </div>
      </template>

      <div v-if="!selectedProduct" class="no-product">
        <ElEmpty description="请选择要录入溯源的商品">
          <ElButton type="primary" @click="showProductSelect = true">选择商品</ElButton>
        </ElEmpty>
      </div>

      <div v-else>
        <ElDescriptions :column="2" border>
          <ElDescriptionsItem label="商品名称"
            >{{ selectedProduct.productName }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="商品编号"
            >{{ selectedProduct.productCode }}
          </ElDescriptionsItem>
          <ElDescriptionsItem>
            <template #label>
              <span>生产批次</span>
              <span class="required-mark">*</span>
            </template>
            <ElInput v-model="formData.batchNo" placeholder="请输入生产批次" />
          </ElDescriptionsItem>
          <ElDescriptionsItem label="商品分类"
            >{{ selectedProduct.categoryName }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="价格">¥{{ selectedProduct.price }}</ElDescriptionsItem>
          <ElDescriptionsItem label="库存">{{ selectedProduct.stock }}</ElDescriptionsItem>
        </ElDescriptions>
      </div>
    </ElCard>

    <template v-if="selectedProduct">
      <ElCard shadow="never" class="form-section">
        <template #header>
          <div class="card-header">
            <span class="title">产地信息</span>
            <span class="required">*</span>
          </div>
        </template>
        <ElForm ref="formRef" :model="formData.origin" :rules="rules" label-width="120px">
          <ElFormItem label="产地名称" prop="originName">
            <ElInput v-model="formData.origin.originName" placeholder="请输入产地名称" />
          </ElFormItem>
          <ElFormItem label="详细地址" prop="originAddress">
            <ElInput v-model="formData.origin.originAddress" placeholder="请输入详细地址" />
          </ElFormItem>
          <ElFormItem label="产地位置">
            <ElInput
              v-model="formData.origin.originLocation"
              placeholder="请输入经纬度坐标，如：127.1536, 44.5238"
            />
          </ElFormItem>
          <ElFormItem label="产地环境照片">
            <ElUpload
              v-model:file-list="fileList"
              :action="uploadUrl"
              :headers="uploadHeaders"
              list-type="picture-card"
              :on-preview="handlePicturePreview"
              :on-remove="handleRemove"
              :on-success="handleSuccess"
              :on-error="handleUploadError"
              :limit="9"
              multiple
            >
              <ElIcon>
                <Plus />
              </ElIcon>
            </ElUpload>
          </ElFormItem>
        </ElForm>
      </ElCard>

      <ElCard shadow="never" class="form-section">
        <template #header>
          <div class="card-header">
            <span class="title">备注说明</span>
          </div>
        </template>
        <ElInput
          v-model="formData.remark"
          type="textarea"
          :rows="4"
          placeholder="请输入其他需要补充的溯源信息..."
        />
      </ElCard>
    </template>

    <ElDialog v-model="dialogVisible" title="图片预览">
      <img :src="dialogImageUrl" alt="preview" style="width: 100%" />
    </ElDialog>

    <ProductSelectDialog v-model="showProductSelect" @select="handleProductSelect" />
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { Plus } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import type { FormInstance, FormRules, UploadProps, UploadUserFile } from 'element-plus'
  import type { TraceAddParams } from '@/types/api/trace'
  import type { ProductListItem } from '@/types/api/product'
  import { useUserStore } from '@/store/modules/user'
  import ProductSelectDialog from './product-select-dialog.vue'
  import { fetchGetProductById } from '@/api/product'

  interface Props {
    formData: TraceAddParams
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:productId': [id: number]
  }>()

  const userStore = useUserStore()
  const formRef = ref<FormInstance>()
  const showProductSelect = ref(false)
  const selectedProduct = ref<ProductListItem | null>(null)

  const rules: FormRules = {
    originName: [{ required: true, message: '请输入产地名称', trigger: 'blur' }],
    originAddress: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
  }

  const fileList = ref<UploadUserFile[]>([])
  const dialogVisible = ref(false)
  const dialogImageUrl = ref('')

  const uploadUrl = computed(() => {
    const baseUrl = import.meta.env.VITE_API_URL || ''
    if (baseUrl === '/') {
      return '/api/upload'
    }
    return `${baseUrl}/api/upload`
  })

  const uploadHeaders = computed(() => ({
    Authorization: userStore.accessToken
  }))

  const loadProductInfo = async (productId: number) => {
    if (!productId) return
    try {
      const res = await fetchGetProductById(productId)
      if (res) {
        selectedProduct.value = res
      }
    } catch (error) {
      console.error('加载商品信息失败:', error)
    }
  }

  const handleProductSelect = (product: ProductListItem) => {
    selectedProduct.value = product
    props.formData.productId = product.id
    emit('update:productId', product.id)
  }

  const handlePicturePreview: UploadProps['onPreview'] = (uploadFile) => {
    dialogImageUrl.value = uploadFile.url!
    dialogVisible.value = true
  }

  const handleSuccess: UploadProps['onSuccess'] = (response) => {
    if (response && response.data && response.data.url) {
      props.formData.origin.originImages = props.formData.origin.originImages || []
      props.formData.origin.originImages.push(response.data.url)
      ElMessage.success('图片上传成功')
    }
  }

  const handleUploadError: UploadProps['onError'] = (error) => {
    console.error('图片上传失败:', error)
    ElMessage.error('图片上传失败，请重试')
  }

  const handleRemove: UploadProps['onRemove'] = (uploadFile) => {
    const index = fileList.value.findIndex((file) => file.uid === uploadFile.uid)
    if (index !== -1 && props.formData.origin.originImages) {
      props.formData.origin.originImages.splice(index, 1)
    }
  }

  const validate = async () => {
    if (!selectedProduct.value) {
      ElMessage.warning('请先选择商品')
      return false
    }
    if (!props.formData.batchNo || !props.formData.batchNo.trim()) {
      ElMessage.warning('请输入生产批次')
      return false
    }
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) {
      ElMessage.warning('请完善产地信息')
      return false
    }
    return true
  }

  watch(
    () => props.formData.productId,
    (newId) => {
      if (newId && !selectedProduct.value) {
        loadProductInfo(newId)
      }
    },
    { immediate: true }
  )

  defineExpose({
    validate
  })
</script>

<style scoped lang="scss">
  .origin-form {
    .form-section {
      margin-bottom: 20px;
      border-radius: calc(var(--custom-radius) / 2 + 2px) !important;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;

      .title {
        font-size: 16px;
        font-weight: 600;
      }

      .required {
        color: var(--el-color-danger);
      }
    }

    .no-product {
      padding: 40px 0;
    }

    :deep(.el-descriptions__label) {
      width: 120px;
    }

    .required-mark {
      color: var(--el-color-danger);
      margin-left: 4px;
      font-size: 14px;
    }
  }
</style>
