<template>
  <el-drawer
    v-model="visible"
    :title="isEdit ? '修改认证申请' : '农户认证申请'"
    size="500"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="auto">
      <el-form-item label="真实姓名" prop="realName">
        <el-input
          v-model="form.realName"
          placeholder="请输入真实姓名"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="身份证号" prop="idCard">
        <el-input
          v-model="form.idCard"
          placeholder="请输入身份证号"
          maxlength="18"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="所在地区" prop="region">
        <el-cascader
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
      </el-form-item>
      <el-form-item label="详细地址" prop="detailAddress">
        <el-input
          v-model="form.detailAddress"
          type="textarea"
          :rows="2"
          placeholder="请输入详细地址"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="认证图片" prop="certificationImage">
        <div class="cert-image-container">
          <ElUpload
            class="cert-image-uploader"
            :show-file-list="false"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept="image/*"
          >
            <div v-if="previewUrl" class="cert-image-wrapper">
              <ElImage
                :src="previewUrl"
                :preview-src-list="[previewUrl]"
                class="w-full h-full rounded-lg object-cover"
                fit="contain"
                @click.stop
              />
              <div class="cert-image-delete" @click.stop="handleRemoveImage">
                <ArtSvgIcon icon="ri:close-line" class="text-white text-sm" />
              </div>
            </div>
            <div v-else class="cert-image-placeholder">
              <ElIcon class="text-2xl text-gray-400">
                <Plus />
              </ElIcon>
            </div>
          </ElUpload>
          <div class="mt-2 text-xs text-gray-400 leading-5">
            <p>请上传身份证正面照片或农场经营证明</p>
            <p>支持 jpg、png、gif 格式，文件大小不超过 2MB</p>
          </div>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules, UploadFile } from 'element-plus'
  import { Plus } from '@element-plus/icons-vue'
  import { fetchFarmerAuth } from '@/api/farmer'
  import { fetchUploadImage, fetchDeleteFile } from '@/api/upload'
  import {
    UPLOAD_LIMITS,
    UPLOAD_PATHS,
    regionData,
    codeToText,
    findRegionCodeByName
  } from '@/utils/constants'

  interface Props {
    modelValue: boolean
    farmerInfo?: Api.Farmer.FarmerInfo | null
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const visible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const isEdit = computed(() => !!props.farmerInfo)

  const formRef = ref<FormInstance>()
  const loading = ref(false)
  const previewUrl = ref('')
  const pendingFile = ref<File | null>(null)
  const originalImageUrl = ref('')

  const form = reactive({
    realName: '',
    idCard: '',
    region: [] as string[],
    detailAddress: '',
    certificationImage: ''
  })

  const idCardValidator = (rule: any, value: string, callback: any) => {
    if (!value) {
      callback(new Error('请输入身份证号'))
    } else if (!/^\d{17}[\dXx]$/.test(value)) {
      callback(new Error('请输入正确的身份证号'))
    } else {
      callback()
    }
  }

  const rules = reactive<FormRules>({
    realName: [
      { required: true, message: '请输入真实姓名', trigger: 'blur' },
      { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    idCard: [{ required: true, validator: idCardValidator, trigger: 'blur' }],
    region: [{ required: true, message: '请选择所在地区', trigger: 'change' }],
    detailAddress: [
      { required: true, message: '请输入详细地址', trigger: 'blur' },
      { min: 5, max: 200, message: '长度在 5 到 200 个字符', trigger: 'blur' }
    ],
    certificationImage: [{ required: true, message: '请上传认证图片', trigger: 'change' }]
  })

  const initForm = () => {
    if (props.farmerInfo) {
      form.realName = props.farmerInfo.realName || ''
      form.idCard = props.farmerInfo.idCard || ''
      form.detailAddress = props.farmerInfo.detailAddress || ''
      form.certificationImage = props.farmerInfo.certificationImage || ''
      previewUrl.value = props.farmerInfo.certificationImage || ''
      originalImageUrl.value = props.farmerInfo.certificationImage || ''

      form.region = findRegionCodeByName(
        props.farmerInfo.province,
        props.farmerInfo.city,
        props.farmerInfo.district
      )
    }
  }

  watch(visible, (val) => {
    if (val) {
      initForm()
    }
  })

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
    form.certificationImage = 'pending'
  }

  const handleRemoveImage = () => {
    pendingFile.value = null
    previewUrl.value = ''
    form.certificationImage = ''
  }

  const handleClose = () => {
    formRef.value?.resetFields()
    pendingFile.value = null
    previewUrl.value = ''
    originalImageUrl.value = ''
    form.region = []
    form.realName = ''
    form.idCard = ''
    form.detailAddress = ''
    form.certificationImage = ''
    visible.value = false
  }

  const handleSubmit = async () => {
    if (!formRef.value) return

    await formRef.value.validate(async (valid) => {
      if (!valid) return

      if (!pendingFile.value && !originalImageUrl.value) {
        ElMessage.error('请上传认证图片')
        return
      }

      loading.value = true
      let uploadedImageUrl = ''
      try {
        if (pendingFile.value) {
          const uploadResult = await fetchUploadImage({
            file: pendingFile.value,
            directory: UPLOAD_PATHS.FARMER_AUTH
          })
          uploadedImageUrl = uploadResult.url
        }

        const province = form.region[0] ? codeToText[form.region[0]] || '' : ''
        const city = form.region[1] ? codeToText[form.region[1]] || '' : ''
        const district = form.region[2] ? codeToText[form.region[2]] || '' : ''

        await fetchFarmerAuth({
          realName: form.realName,
          idCard: form.idCard.toUpperCase(),
          province,
          city,
          district,
          detailAddress: form.detailAddress,
          certificationImage: uploadedImageUrl || originalImageUrl.value
        })

        if (
          uploadedImageUrl &&
          originalImageUrl.value &&
          uploadedImageUrl !== originalImageUrl.value
        ) {
          try {
            await fetchDeleteFile({ fileUrl: originalImageUrl.value })
          } catch (deleteError) {
            console.error('删除原图片失败:', deleteError)
          }
        }

        ElMessage.success(isEdit.value ? '修改成功' : '提交成功')
        emit('success')
        handleClose()
      } catch (error) {
        console.error('提交认证失败:', error)
        if (uploadedImageUrl && !originalImageUrl.value) {
          try {
            await fetchDeleteFile({ fileUrl: uploadedImageUrl })
          } catch (deleteError) {
            console.error('删除上传图片失败:', deleteError)
          }
        }
      } finally {
        loading.value = false
      }
    })
  }
</script>

<style scoped>
  .cert-image-container {
    display: flex;
    flex-direction: column;
  }

  .cert-image-uploader {
    display: block;
    height: 80px;
  }

  .cert-image-placeholder {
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

  .cert-image-placeholder:hover {
    border-color: var(--el-color-primary);
  }

  .cert-image-wrapper {
    position: relative;
    width: 80px;
    height: 80px;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
  }

  .cert-image-wrapper :deep(.el-image) {
    display: block;
  }

  .cert-image-wrapper :deep(.el-image__inner) {
    vertical-align: top;
  }

  .cert-image-delete {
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

  .cert-image-wrapper:hover .cert-image-delete {
    opacity: 1;
  }
</style>
