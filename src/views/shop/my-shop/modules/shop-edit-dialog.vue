<template>
  <ElDrawer
    v-model="visible"
    title="编辑店铺信息"
    size="450px"
    :close-on-click-modal="true"
    @close="handleClose"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px" label-position="right">
      <ElFormItem label="店铺名称" prop="shopName">
        <ElInput
          v-model="form.shopName"
          placeholder="请输入店铺名称"
          maxlength="50"
          show-word-limit
        />
      </ElFormItem>

      <ElFormItem label="店铺头像" prop="avatar">
        <div class="avatar-container">
          <ElUpload
            class="avatar-uploader"
            :show-file-list="false"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept="image/*"
          >
            <div v-if="previewUrl" class="avatar-wrapper">
              <ElImage
                :src="previewUrl"
                :preview-src-list="[previewUrl]"
                class="w-20 h-20 rounded-lg object-cover"
                fit="cover"
                @click.stop
              />
              <div class="avatar-delete" @click.stop="handleRemoveAvatar">
                <ArtSvgIcon icon="ri:close-line" class="text-white text-sm" />
              </div>
            </div>
            <div v-else class="avatar-placeholder">
              <ElIcon class="text-2xl text-gray-400">
                <Plus />
              </ElIcon>
            </div>
          </ElUpload>
          <div class="mt-2 text-xs text-gray-400 leading-5">
            <p>支持 jpg、png、gif 格式，建议尺寸 200x200 像素，文件大小不超过 2MB</p>
          </div>
        </div>
      </ElFormItem>

      <ElFormItem label="所在地区" prop="region">
        <ElCascader
          v-model="form.region"
          :options="regionData"
          :props="{
            value: 'value',
            label: 'label',
            children: 'children',
            expandTrigger: 'hover' as const
          }"
          placeholder="请选择省/市/区"
          clearable
          class="w-full"
        />
      </ElFormItem>

      <ElFormItem label="详细地址" prop="detailAddress">
        <ElInput
          v-model="form.detailAddress"
          placeholder="请输入详细地址"
          maxlength="200"
          show-word-limit
        />
      </ElFormItem>

      <ElFormItem label="店铺描述" prop="description">
        <ElInput
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请输入店铺描述"
          maxlength="500"
          show-word-limit
        />
      </ElFormItem>
    </ElForm>

    <template #footer>
      <div class="flex justify-end gap-2">
        <ElButton @click="handleClose">取消</ElButton>
        <ElButton type="primary" :loading="loading" v-ripple @click="handleSubmit"> 保存</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules, UploadFile } from 'element-plus'
  import { ElMessage } from 'element-plus'
  import { Plus } from '@element-plus/icons-vue'
  import { fetchUpdateShop } from '@/api/shop'
  import { fetchUploadImage } from '@/api/upload'
  import {
    UPLOAD_LIMITS,
    UPLOAD_PATHS,
    regionData,
    codeToText,
    findRegionCodeByName
  } from '@/utils/constants'

  interface Props {
    modelValue: boolean
    shopData: Api.Shop.ShopListItem
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    success: []
  }>()

  const visible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const formRef = ref<FormInstance>()
  const loading = ref(false)
  const pendingFile = ref<File | null>(null)
  const previewUrl = ref('')

  const form = reactive({
    id: 0,
    shopName: '',
    avatar: '',
    description: '',
    region: [] as string[],
    detailAddress: ''
  })

  const rules = reactive<FormRules>({
    shopName: [
      { required: true, message: '请输入店铺名称', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ]
  })

  const syncFormData = () => {
    if (props.shopData) {
      form.id = props.shopData.id
      form.shopName = props.shopData.shopName || ''
      form.avatar = props.shopData.avatar || ''
      form.description = props.shopData.description || ''
      form.detailAddress = props.shopData.detailAddress || ''

      const { province, city, district } = props.shopData
      if (province && city && district) {
        form.region = findRegionCodeByName(province, city, district)
      } else {
        form.region = []
      }

      previewUrl.value = props.shopData.avatar || ''
      pendingFile.value = null
    }
  }

  const handleFileChange = (uploadFile: UploadFile) => {
    const file = uploadFile.raw
    if (!file) return

    if (!UPLOAD_LIMITS.IMAGE_ALLOWED_TYPES.includes(file.type)) {
      ElMessage.error('只能上传图片文件')
      return
    }
    if (file.size > UPLOAD_LIMITS.IMAGE_MAX_SIZE) {
      ElMessage.error('图片大小不能超过 2MB')
      return
    }

    pendingFile.value = file
    previewUrl.value = URL.createObjectURL(file)
  }

  const handleRemoveAvatar = () => {
    pendingFile.value = null
    previewUrl.value = ''
    form.avatar = ''
  }

  const handleClose = () => {
    formRef.value?.resetFields()
    pendingFile.value = null
    previewUrl.value = ''
    form.region = []
    form.detailAddress = ''
    visible.value = false
  }

  const handleSubmit = async () => {
    if (!formRef.value) return

    await formRef.value.validate(async (valid) => {
      if (valid) {
        loading.value = true
        try {
          let avatarUrl = form.avatar

          if (pendingFile.value) {
            const result = await fetchUploadImage({
              file: pendingFile.value,
              directory: UPLOAD_PATHS.SHOP_AVATAR
            })
            avatarUrl = result.url
          }

          const province = form.region[0] ? codeToText[form.region[0]] || '' : ''
          const city = form.region[1] ? codeToText[form.region[1]] || '' : ''
          const district = form.region[2] ? codeToText[form.region[2]] || '' : ''

          await fetchUpdateShop({
            id: form.id,
            shopName: form.shopName,
            avatar: avatarUrl,
            description: form.description,
            province,
            city,
            district,
            detailAddress: form.detailAddress
          })
          ElMessage.success('店铺信息更新成功')
          emit('success')
          handleClose()
        } catch (error) {
          console.error('更新店铺信息失败:', error)
          ElMessage.error('更新店铺信息失败')
        } finally {
          loading.value = false
        }
      }
    })
  }

  watch(
    () => props.modelValue,
    (val) => {
      if (val) {
        syncFormData()
      }
    }
  )
</script>

<style scoped>
  .avatar-container {
    display: flex;
    flex-direction: column;
  }

  .avatar-uploader {
    display: block;
    height: 80px;
  }

  .avatar-placeholder {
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

  .avatar-placeholder:hover {
    border-color: var(--el-color-primary);
  }

  .avatar-wrapper {
    position: relative;
    width: 80px;
    height: 80px;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
  }

  .avatar-wrapper :deep(.el-image) {
    display: block;
  }

  .avatar-wrapper :deep(.el-image__inner) {
    vertical-align: top;
  }

  .avatar-delete {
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

  .avatar-wrapper:hover .avatar-delete {
    opacity: 1;
  }
</style>
