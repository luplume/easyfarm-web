<template>
  <ElDrawer
    v-model="visible"
    title=""
    size="480px"
    class="shop-detail-drawer"
    :show-close="false"
    @close="handleClose"
  >
    <template #header>
      <div class="drawer-header">
        <div class="title">店铺详情</div>
        <ElIcon class="close-icon" @click="handleClose">
          <Close />
        </ElIcon>
      </div>
    </template>

    <div v-if="shopData" class="drawer-content">
      <div class="profile-section">
        <div class="avatar-wrapper">
          <ElImage
            :src="shopData.avatar || 'https://picsum.photos/seed/shop/200/200'"
            :preview-src-list="[shopData.avatar || 'https://picsum.photos/seed/shop/200/200']"
            class="shop-avatar"
            fit="cover"
            preview-teleported
          />
          <div class="status-badge" :class="shopData.status === 1 ? 'active' : 'inactive'">
            {{ shopData.status === 1 ? '营业中' : '休息中' }}
          </div>
        </div>
        <h2 class="shop-name">{{ shopData.shopName || '-' }}</h2>
        <p class="shop-description">{{ shopData.description || '暂无店铺描述' }}</p>
      </div>

      <div class="info-list">
        <div class="info-row">
          <div class="info-icon">
            <ElIcon :size="18"><User /></ElIcon>
          </div>
          <div class="info-content">
            <span class="info-label">店主</span>
            <span class="info-value">{{ shopData.farmerName || '-' }}</span>
          </div>
        </div>

        <div class="info-row">
          <div class="info-icon">
            <ElIcon :size="18"><Phone /></ElIcon>
          </div>
          <div class="info-content">
            <span class="info-label">电话</span>
            <span class="info-value">{{ shopData.phone || '-' }}</span>
          </div>
        </div>

        <div class="info-row">
          <div class="info-icon">
            <ElIcon :size="18"><Location /></ElIcon>
          </div>
          <div class="info-content">
            <span class="info-label">地址</span>
            <span class="info-value">{{ fullAddress || '-' }}</span>
          </div>
        </div>

        <div class="info-row">
          <div class="info-icon">
            <ElIcon :size="18"><Calendar /></ElIcon>
          </div>
          <div class="info-content">
            <span class="info-label">开店日期</span>
            <span class="info-value">{{ shopData.openTime || '-' }}</span>
          </div>
        </div>

        <div class="info-row">
          <div class="info-icon">
            <ElIcon :size="18"><Clock /></ElIcon>
          </div>
          <div class="info-content">
            <span class="info-label">创建时间</span>
            <span class="info-value">{{ shopData.createdTime || '-' }}</span>
          </div>
        </div>
      </div>
    </div>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { Close, User, Phone, Location, Calendar, Clock } from '@element-plus/icons-vue'

  defineOptions({ name: 'ShopDetailDialog' })

  const props = defineProps<{
    modelValue: boolean
    shopData?: Api.Shop.ShopListItem
  }>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
  }>()

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const fullAddress = computed(() => {
    if (!props.shopData) return ''
    const { province, city, district, detailAddress } = props.shopData
    const parts = [province, city, district, detailAddress].filter(Boolean)
    return parts.join('') || ''
  })

  const handleClose = () => {
    visible.value = false
  }
</script>

<style scoped>
  .shop-detail-drawer :deep(.el-drawer__header) {
    padding: 0;
    margin: 0;
  }

  .shop-detail-drawer :deep(.el-drawer__body) {
    padding: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-light);
  }

  .title {
    font-size: 18px;
    color: var(--text-primary);
  }

  .close-icon {
    font-size: 20px;
    color: var(--text-disabled);
    cursor: pointer;
    transition: color 0.2s;
  }

  .close-icon:hover {
    color: var(--text-secondary);
  }

  .drawer-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow-y: auto;
  }

  .profile-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 32px 24px;
    background: linear-gradient(180deg, var(--el-color-primary-light-9) 0%, transparent 100%);
  }

  .avatar-wrapper {
    position: relative;
    margin-bottom: 16px;
  }

  .shop-avatar {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    border: 4px solid #fff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .status-badge {
    position: absolute;
    bottom: 4px;
    right: 4px;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 12px;
    color: #fff;
    white-space: nowrap;
  }

  .status-badge.active {
    background: var(--el-color-success);
  }

  .status-badge.inactive {
    background: var(--el-color-info);
  }

  .shop-name {
    font-size: 20px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 8px 0;
    text-align: center;
  }

  .shop-description {
    font-size: 14px;
    color: var(--text-secondary);
    margin: 0;
    text-align: center;
    max-width: 280px;
    line-height: 1.5;
  }

  .info-list {
    padding: 8px 0;
  }

  .info-row {
    display: flex;
    align-items: center;
    padding: 14px 24px;
    transition: background 0.2s;
  }

  .info-row:hover {
    background: var(--bg-section);
  }

  .info-icon {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--el-color-primary-light-9);
    border-radius: 10px;
    color: var(--el-color-primary);
    flex-shrink: 0;
  }

  .info-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    margin-left: 14px;
    min-width: 0;
  }

  .info-label {
    font-size: 12px;
    color: var(--text-disabled);
    margin-bottom: 2px;
  }

  .info-value {
    font-size: 14px;
    color: var(--text-secondary);
  }
</style>
