<template>
  <ElDrawer
    v-model="visible"
    :title="isEdit ? '编辑商品' : '新增商品'"
    size="500px"
    :close-on-click-modal="true"
    @close="handleClose"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px" label-position="right">
      <ElFormItem label="商品封面">
        <div class="cover-container">
          <ElUpload
            class="cover-uploader"
            :show-file-list="false"
            :auto-upload="false"
            :on-change="handleCoverChange"
            accept="image/*"
          >
            <div v-if="form.coverImage" class="cover-wrapper">
              <ElImage
                :src="form.coverImage"
                :preview-src-list="[form.coverImage]"
                class="w-20 h-20 rounded-lg object-cover"
                fit="cover"
                @click.stop
              />
              <div class="cover-delete" @click.stop="handleRemoveCover">
                <ArtSvgIcon icon="ri:close-line" class="text-white text-sm" />
              </div>
            </div>
            <div v-else class="cover-placeholder">
              <ElIcon class="text-2xl text-gray-400">
                <Plus />
              </ElIcon>
            </div>
          </ElUpload>
          <div class="mt-2 text-xs text-gray-400 leading-5">
            <p>支持 jpg、png、gif 格式，建议尺寸 800x800 像素，文件大小不超过 2MB</p>
          </div>
        </div>
      </ElFormItem>

      <ElFormItem v-if="isEdit" label="商品编码">
        <ElInput
          v-model="form.productCode"
          disabled
          placeholder="系统自动生成"
          style="width: 200px"
        />
      </ElFormItem>

      <ElFormItem label="商品名称" prop="productName">
        <ElInput
          v-model="form.productName"
          type="textarea"
          :autosize="{ minRows: 1, maxRows: 3 }"
          placeholder="请输入商品名称"
          maxlength="100"
          show-word-limit
          style="width: 300px"
        />
      </ElFormItem>

      <ElFormItem label="商品分类" prop="categoryId">
        <ElCascader
          v-model="form.categoryId"
          :options="categoryTreeData"
          :props="cascaderProps"
          placeholder="请选择商品分类"
          clearable
          :show-all-levels="true"
          style="width: 250px"
        />
      </ElFormItem>

      <ElFormItem label="商品价格" prop="price">
        <ElInputNumber
          v-model="form.price"
          :min="0"
          :precision="2"
          :step="1"
          placeholder="请输入价格"
          style="width: 150px"
        />
      </ElFormItem>

      <ElFormItem label="库存数量" prop="stock">
        <ElInputNumber
          v-model="form.stock"
          :min="0"
          :step="1"
          placeholder="请输入库存"
          style="width: 150px"
        />
      </ElFormItem>

      <ElFormItem label="是否上架">
        <ElSwitch v-model="form.status" :active-value="1" :inactive-value="0" />
      </ElFormItem>

      <ElFormItem label="商品描述">
        <ElInput
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请输入商品描述"
          maxlength="500"
          show-word-limit
          style="width: 300px"
        />
      </ElFormItem>

      <ElFormItem label="商品图片">
        <div class="gallery-section">
          <div class="gallery-grid">
            <div v-for="(img, index) in form.sliderImages" :key="index" class="gallery-item">
              <ElImage
                :src="img"
                :preview-src-list="form.sliderImages"
                :initial-index="index"
                fit="cover"
                class="gallery-image"
              />
              <div class="gallery-delete" @click.stop="handleRemoveImage(index)">
                <ArtSvgIcon icon="ri:close-line" class="text-white text-sm" />
              </div>
            </div>
            <ElUpload
              class="gallery-uploader"
              :show-file-list="false"
              :auto-upload="false"
              :on-change="handleGalleryChange"
              accept="image/*"
            >
              <div class="gallery-item gallery-placeholder">
                <ElIcon class="text-xl text-gray-400">
                  <Plus />
                </ElIcon>
              </div>
            </ElUpload>
          </div>
        </div>
      </ElFormItem>
    </ElForm>

    <template #footer>
      <div class="flex justify-end gap-2">
        <ElButton @click="handleClose">取消</ElButton>
        <ElButton type="primary" :loading="submitLoading" @click="handleSubmit">保存</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules, UploadFile } from 'element-plus'
  import { Plus } from '@element-plus/icons-vue'
  import ArtSvgIcon from '@/components/core/base/art-svg-icon/index.vue'
  import { fetchAddProduct, fetchUpdateProduct, fetchGetCategoryTree } from '@/api/product'
  import { fetchUploadImage } from '@/api/upload'
  import { UPLOAD_LIMITS, UPLOAD_PATHS, UPLOAD_ERROR_MESSAGES } from '@/utils/constants'

  type ProductListItem = Api.Product.ProductListItem
  type CategoryListItem = Api.Product.CategoryListItem

  interface Props {
    modelValue: boolean
    productData?: ProductListItem
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void

    (e: 'success'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    productData: undefined
  })

  const emit = defineEmits<Emits>()

  const formRef = ref<FormInstance>()
  const categoryTreeData = ref<CategoryListItem[]>([])
  const submitLoading = ref(false)

  const cascaderProps = {
    label: 'categoryName',
    value: 'id',
    children: 'children',
    checkStrictly: true,
    emitPath: false
  }

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const isEdit = computed(() => !!props.productData?.id)

  const rules = reactive<FormRules>({
    productName: [
      { required: true, message: '请输入商品名称', trigger: 'blur' },
      { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
    ],
    categoryId: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
    price: [{ required: true, message: '请输入商品价格', trigger: 'blur' }],
    stock: [{ required: true, message: '请输入库存数量', trigger: 'blur' }]
  })

  const form = reactive({
    id: 0,
    productName: '',
    productCode: '',
    categoryId: undefined as number | undefined,
    price: 0,
    stock: 0,
    status: 0,
    coverImage: '',
    sliderImages: [] as string[],
    description: ''
  })

  const validateAndUpload = async (file: File): Promise<string | null> => {
    if (!UPLOAD_LIMITS.IMAGE_ALLOWED_TYPES.includes(file.type)) {
      ElMessage.error(UPLOAD_ERROR_MESSAGES.IMAGE_ONLY)
      return null
    }
    if (file.size > UPLOAD_LIMITS.IMAGE_MAX_SIZE) {
      ElMessage.error(UPLOAD_ERROR_MESSAGES.IMAGE_EXCEED_SIZE)
      return null
    }

    try {
      const result = await fetchUploadImage({ file, directory: UPLOAD_PATHS.PRODUCT_IMAGE })
      return result.url
    } catch {
      ElMessage.error(UPLOAD_ERROR_MESSAGES.UPLOAD_FAILED)
      return null
    }
  }

  const handleCoverChange = async (uploadFile: UploadFile) => {
    const file = uploadFile.raw
    if (!file) return

    const url = await validateAndUpload(file)
    if (url) {
      form.coverImage = url
    }
  }

  const handleRemoveCover = () => {
    form.coverImage = ''
  }

  const handleGalleryChange = async (uploadFile: UploadFile) => {
    const file = uploadFile.raw
    if (!file) return

    const url = await validateAndUpload(file)
    if (url) {
      form.sliderImages.push(url)
    }
  }

  const handleRemoveImage = (index: number) => {
    form.sliderImages.splice(index, 1)
  }

  const loadCategoryTree = async () => {
    try {
      const data = await fetchGetCategoryTree()
      categoryTreeData.value = data || []
    } catch (error) {
      console.error('加载分类树失败:', error)
      categoryTreeData.value = []
    }
  }

  const initForm = () => {
    if (props.productData && props.productData.id) {
      let sliderImages: string[] = []
      if (props.productData.sliderImages) {
        try {
          const parsed = JSON.parse(props.productData.sliderImages)
          sliderImages = Array.isArray(parsed) ? parsed : []
        } catch {
          sliderImages = []
        }
      }

      Object.assign(form, {
        id: props.productData.id,
        productName: props.productData.productName,
        productCode: props.productData.productCode,
        categoryId: props.productData.categoryId || undefined,
        price: props.productData.price,
        stock: props.productData.stock,
        status: props.productData.status,
        coverImage: props.productData.coverImage,
        sliderImages,
        description: props.productData.description || ''
      })
    } else {
      Object.assign(form, {
        id: 0,
        productName: '',
        productCode: '',
        categoryId: undefined,
        price: 0,
        stock: 0,
        status: 0,
        coverImage: '',
        sliderImages: [],
        description: ''
      })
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
    () => props.productData,
    (newData) => {
      if (newData && props.modelValue) initForm()
    },
    { deep: true }
  )

  const handleClose = () => {
    visible.value = false
    formRef.value?.resetFields()
    form.sliderImages = []
  }

  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()

      submitLoading.value = true

      if (isEdit.value) {
        const submitData = {
          id: form.id,
          productName: form.productName,
          categoryId: form.categoryId,
          price: form.price,
          stock: form.stock,
          status: form.status,
          coverImage: form.coverImage,
          sliderImages:
            form.sliderImages.length > 0 ? JSON.stringify(form.sliderImages) : undefined,
          description: form.description || undefined
        }

        await fetchUpdateProduct(submitData as any)
        ElMessage.success('修改成功')
      } else {
        const addData = {
          productName: form.productName,
          categoryId: form.categoryId!,
          price: form.price,
          stock: form.stock,
          coverImage: form.coverImage,
          sliderImages:
            form.sliderImages.length > 0 ? JSON.stringify(form.sliderImages) : undefined,
          description: form.description || undefined
        }

        await fetchAddProduct(addData as any)
        ElMessage.success('新增成功')
      }

      emit('success')
      handleClose()
    } catch (error) {
      console.log('表单验证失败:', error)
    } finally {
      submitLoading.value = false
    }
  }
</script>

<style scoped>
  .cover-container {
    display: flex;
    flex-direction: column;
  }

  .cover-uploader {
    display: block;
    height: 80px;
  }

  .cover-placeholder {
    width: 80px;
    height: 80px;
    border: 1px dashed #d9d9d9;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 0.3s;
  }

  .cover-placeholder:hover {
    border-color: var(--el-color-primary);
  }

  .cover-wrapper {
    position: relative;
    width: 80px;
    height: 80px;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
  }

  .cover-wrapper :deep(.el-image) {
    display: block;
  }

  .cover-wrapper :deep(.el-image__inner) {
    vertical-align: top;
  }

  .cover-delete {
    position: absolute;
    top: 0;
    right: 0;
    width: 20px;
    height: 20px;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 0 8px 0 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.3s;
  }

  .cover-wrapper:hover .cover-delete {
    opacity: 1;
  }

  .gallery-section {
    width: 100%;
  }

  .gallery-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .gallery-uploader {
    display: inline-block;
  }

  .gallery-item {
    position: relative;
    width: 80px;
    height: 80px;
    border-radius: 8px;
    overflow: hidden;
  }

  .gallery-image {
    width: 100%;
    height: 100%;
    cursor: pointer;
  }

  .gallery-placeholder {
    border: 1px dashed #d9d9d9;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 0.3s;
  }

  .gallery-placeholder:hover {
    border-color: var(--el-color-primary);
  }

  .gallery-delete {
    position: absolute;
    top: 0;
    right: 0;
    width: 20px;
    height: 20px;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.3s;
  }

  .gallery-item:hover .gallery-delete {
    opacity: 1;
  }
</style>
