<template>
  <ElDrawer
    v-model="drawerVisible"
    :title="drawerTitle"
    direction="rtl"
    size="480px"
    destroy-on-close
  >
    <ElForm :model="formData" label-width="auto" :rules="rules" ref="formRef" class="auth-form">
      <ElFormItem label="真实姓名" prop="realName">
        <ElInput v-model="formData.realName" placeholder="请输入真实姓名" :disabled="isAuditMode" />
      </ElFormItem>
      <ElFormItem label="身份证号" prop="idCard">
        <ElInput v-model="formData.idCard" placeholder="请输入身份证号" :disabled="isAuditMode" />
      </ElFormItem>
      <ElFormItem label="所在地区" prop="region">
        <ElCascader
          v-model="formData.region"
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
          :disabled="isAuditMode"
        />
      </ElFormItem>
      <ElFormItem label="详细地址" prop="detailAddress">
        <ElInput
          v-model="formData.detailAddress"
          placeholder="请输入详细地址"
          type="textarea"
          :rows="2"
          :disabled="isAuditMode"
        />
      </ElFormItem>
      <ElFormItem label="认证图片" prop="certificationImage">
        <div class="image-container">
          <ElUpload
            class="image-uploader"
            :show-file-list="false"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept="image/*"
            :disabled="isAuditMode"
          >
            <div v-if="previewUrl" class="image-wrapper">
              <ElImage :src="previewUrl" class="w-20 h-20 rounded-lg object-cover" fit="cover" />
              <div v-if="!isAuditMode" class="image-overlay" @click.stop="handleRemoveImage">
                <ArtSvgIcon icon="ri:delete-bin-line" class="text-white text-lg" />
              </div>
            </div>
            <div v-else class="image-placeholder">
              <ElIcon class="text-2xl text-gray-400">
                <Plus />
              </ElIcon>
            </div>
          </ElUpload>
          <div class="mt-2 text-xs text-gray-400 leading-5">
            <p>支持 jpg、png、gif 格式，建议上传身份证或营业执照照片，文件大小不超过 2MB</p>
          </div>
        </div>
      </ElFormItem>
      <ElFormItem label="审核结果" prop="status" v-if="isAuditMode">
        <ElSelect v-model="status" placeholder="请选择审核结果" style="width: 100%">
          <ElOption label="通过" value="2" />
          <ElOption label="不通过" value="3" />
          <ElOption label="禁用" value="4" />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="drawer-footer">
        <ElButton @click="drawerVisible = false">取消</ElButton>
        <ElButton type="primary" @click="handleSubmit">确定</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import type { UploadFile } from 'element-plus'
  import { Plus } from '@element-plus/icons-vue'
  import { fetchSubmitFarmerAuth, fetchAuditFarmerAuth } from '@/api/system-manage'
  import { fetchUploadImage } from '@/api/upload'
  import {
    regionData,
    codeToText,
    findRegionCodeByName,
    UPLOAD_LIMITS,
    UPLOAD_PATHS
  } from '@/utils/constants'

  defineOptions({ name: 'FarmerAuthDrawer' })

  const props = defineProps<{
    modelValue: boolean
    farmerData?: Api.SystemManage.FarmerItem
  }>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }>()

  const drawerVisible = ref(props.modelValue)
  const formRef = ref()
  const status = ref()
  const isAuditMode = ref(false)
  const previewUrl = ref('')
  const pendingFile = ref<File | null>(null)

  const drawerTitle = computed(() => {
    return isAuditMode.value ? '审核农户认证' : '提交农户认证'
  })

  const formData = ref<{
    id: number
    userId: number
    realName: string
    idCard: string
    region: string[]
    province: string
    city: string
    district: string
    detailAddress: string
    certificationImage: string
    status: number
    authTime: string
    createdTime: string
    updatedTime: string
  }>({
    id: 0,
    userId: 0,
    realName: '',
    idCard: '',
    region: [],
    province: '',
    city: '',
    district: '',
    detailAddress: '',
    certificationImage: '',
    status: 0,
    authTime: '',
    createdTime: '',
    updatedTime: ''
  })

  const rules = computed(() => {
    if (isAuditMode.value) {
      return {
        status: [{ required: true, message: '请选择认证状态', trigger: 'change' }]
      }
    } else {
      return {
        realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
        idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
        region: [{ required: true, message: '请选择所在地区', trigger: 'change' }],
        detailAddress: [{ required: true, message: '请输入详细地址', trigger: 'blur' }],
        certificationImage: [{ required: true, message: '请输入认证图片URL', trigger: 'blur' }]
      }
    }
  })

  watch(
    () => props.modelValue,
    (newValue) => {
      drawerVisible.value = newValue
    }
  )

  watch(
    () => props.farmerData,
    (newValue) => {
      if (newValue) {
        formData.value = { ...newValue, region: [] }
        const { province, city, district } = newValue
        if (province && city && district) {
          formData.value.region = findRegionCodeByName(province, city, district)
        }
        previewUrl.value = newValue.certificationImage || ''
        pendingFile.value = null
        isAuditMode.value = true
        status.value = ''
      } else {
        isAuditMode.value = false
        formData.value.region = []
        previewUrl.value = ''
        pendingFile.value = null
      }
    },
    { deep: true, immediate: true }
  )

  watch(drawerVisible, (newValue) => {
    emit('update:modelValue', newValue)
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
  }

  const handleRemoveImage = () => {
    pendingFile.value = null
    previewUrl.value = ''
    formData.value.certificationImage = ''
  }

  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      if (isAuditMode.value) {
        if (!status.value) {
          ElMessage.error('请选择审核结果')
          return
        }

        await fetchAuditFarmerAuth(formData.value.id, Number(status.value))
        ElMessage.success('审核成功')
      } else {
        await formRef.value.validate()

        let certificationImage = formData.value.certificationImage
        if (pendingFile.value) {
          const result = await fetchUploadImage({
            file: pendingFile.value,
            directory: UPLOAD_PATHS.FARMER_AUTH
          })
          certificationImage = result.url
        }

        const province = formData.value.region[0] ? codeToText[formData.value.region[0]] || '' : ''
        const city = formData.value.region[1] ? codeToText[formData.value.region[1]] || '' : ''
        const district = formData.value.region[2] ? codeToText[formData.value.region[2]] || '' : ''

        await fetchSubmitFarmerAuth({
          ...formData.value,
          province,
          city,
          district,
          certificationImage
        })
        ElMessage.success('认证申请提交成功，等待审核')
      }

      drawerVisible.value = false
      emit('success')
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('操作失败，请稍后重试')
    }
  }
</script>

<style scoped>
  .drawer-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }

  .auth-form {
    :deep(.el-form-item__label) {
      justify-content: flex-start;
      padding-right: 12px;
    }
  }

  .image-container {
    display: flex;
    flex-direction: column;
  }

  .image-uploader {
    display: block;
    height: 80px;
  }

  .image-placeholder {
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

  .image-placeholder:hover {
    border-color: var(--el-color-primary);
  }

  .image-wrapper {
    position: relative;
    width: 80px;
    height: 80px;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
  }

  .image-wrapper :deep(.el-image) {
    display: block;
  }

  .image-wrapper :deep(.el-image__inner) {
    vertical-align: top;
  }

  .image-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s;
  }

  .image-wrapper:hover .image-overlay {
    opacity: 1;
  }
</style>
