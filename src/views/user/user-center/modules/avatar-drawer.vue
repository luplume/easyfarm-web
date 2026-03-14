<template>
  <ElDrawer v-model="drawerVisible" title="更换头像" size="480px" @close="handleClose">
    <ElTabs v-model="activeTab">
      <ElTabPane label="系统头像" name="system">
        <div class="system-avatars">
          <div
            v-for="index in 16"
            :key="index"
            class="avatar-item"
            :class="{ active: selectedAvatar === index }"
            @click="selectedAvatar = index"
          >
            <ElImage :src="getAvatarUrl(index)" fit="cover" />
            <div v-if="selectedAvatar === index" class="selected-mark">
              <ArtSvgIcon icon="ri:check-line" />
            </div>
          </div>
        </div>
      </ElTabPane>
      <ElTabPane label="自定义上传" name="custom">
        <div class="custom-upload">
          <div class="upload-area" @click="handleUploadClick">
            <ElImage v-if="previewUrl" :src="previewUrl" fit="cover" class="preview-image" />
            <div v-else class="upload-placeholder">
              <ArtSvgIcon icon="ri:image-add-line" class="upload-icon" />
              <span>点击上传头像</span>
            </div>
          </div>
          <input
            ref="fileInputRef"
            type="file"
            accept="image/*"
            style="display: none"
            @change="handleFileChange"
          />
          <div class="upload-tips">
            <p>支持 JPG、PNG 格式，文件大小不超过 2MB</p>
          </div>
        </div>
      </ElTabPane>
    </ElTabs>

    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" :loading="loading" @click="handleSubmit" v-ripple> 确定 </ElButton>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { fetchUpdateCurrentUser } from '@/api/user'
  import { fetchUploadImage } from '@/api/upload'

  defineOptions({ name: 'AvatarDrawer' })

  interface Props {
    visible: boolean
    currentAvatar?: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    success: []
  }>()

  const drawerVisible = computed({
    get: () => props.visible,
    set: (val) => emit('update:visible', val)
  })

  const activeTab = ref('system')
  const selectedAvatar = ref(1)
  const previewUrl = ref('')
  const selectedFile = ref<File | null>(null)
  const fileInputRef = ref<HTMLInputElement>()
  const loading = ref(false)

  const systemAvatars = import.meta.glob('@/assets/images/avatar/avatar*.png', {
    eager: true,
    import: 'default'
  })

  const getAvatarUrl = (index: number): string => {
    const key = `/src/assets/images/avatar/avatar${index}.png`
    return (systemAvatars[key] as string) || ''
  }

  const getSystemAvatarPath = (index: number): string => {
    return `/avatar/avatar${index}.png`
  }

  watch(
    () => props.visible,
    (val) => {
      if (val) {
        activeTab.value = 'system'
        previewUrl.value = ''
        selectedFile.value = null
        selectedAvatar.value = 1
      }
    }
  )

  const handleUploadClick = (): void => {
    fileInputRef.value?.click()
  }

  const handleFileChange = (event: Event): void => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      ElMessage.warning('文件大小不能超过 2MB')
      target.value = ''
      return
    }

    selectedFile.value = file
    previewUrl.value = URL.createObjectURL(file)
    target.value = ''
  }

  const handleSubmit = async (): Promise<void> => {
    try {
      loading.value = true

      let avatarUrl: string

      if (activeTab.value === 'custom') {
        if (!selectedFile.value) {
          ElMessage.warning('请先选择要上传的头像')
          return
        }

        const result = await fetchUploadImage({
          file: selectedFile.value,
          directory: 'avatar'
        })
        avatarUrl = result.url
      } else {
        avatarUrl = getSystemAvatarPath(selectedAvatar.value)
      }

      await fetchUpdateCurrentUser({ avatar: avatarUrl })

      ElMessage.success('修改成功')
      emit('success')
      handleClose()
    } catch (error) {
      console.error('修改头像失败:', error)
      ElMessage.error('修改头像失败')
    } finally {
      loading.value = false
    }
  }

  const handleClose = (): void => {
    if (previewUrl.value) {
      URL.revokeObjectURL(previewUrl.value)
    }
    previewUrl.value = ''
    selectedFile.value = null
    drawerVisible.value = false
  }
</script>

<style lang="scss" scoped>
  .system-avatars {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    padding: 12px 0;

    .avatar-item {
      position: relative;
      aspect-ratio: 1;
      border-radius: 50%;
      overflow: hidden;
      cursor: pointer;
      border: 3px solid transparent;
      transition: all 0.3s;

      &:hover {
        transform: scale(1.05);
      }

      &.active {
        border-color: var(--el-color-primary);
      }

      :deep(.el-image) {
        width: 100%;
        height: 100%;
      }

      .selected-mark {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0, 0, 0, 0.3);
        color: #fff;
        font-size: 24px;
      }
    }
  }

  .custom-upload {
    .upload-area {
      width: 200px;
      height: 200px;
      margin: 20px auto;
      border-radius: 50%;
      overflow: hidden;
      cursor: pointer;
      border: 2px dashed var(--el-border-color);
      transition: border-color 0.3s;

      &:hover {
        border-color: var(--el-color-primary);
      }

      .preview-image {
        width: 100%;
        height: 100%;
      }

      .upload-placeholder {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: var(--el-fill-color-light);
        color: var(--el-text-color-secondary);

        .upload-icon {
          font-size: 48px;
          margin-bottom: 8px;
        }

        span {
          font-size: 14px;
        }
      }
    }

    .upload-tips {
      text-align: center;
      color: var(--el-text-color-secondary);
      font-size: 12px;
    }
  }
</style>
