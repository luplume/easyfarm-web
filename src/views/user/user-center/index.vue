<template>
  <div class="user-center-page art-full-height">
    <ElCard class="profile-card" shadow="never">
      <div class="profile-header">
        <div class="avatar-section" @click="handleAvatarClick">
          <ElImage class="avatar" :src="avatarUrl" fit="cover" />
          <div class="avatar-overlay">
            <ArtSvgIcon icon="ri:camera-line" class="camera-icon" />
            <span>更换头像</span>
          </div>
        </div>
        <div class="user-info">
          <div class="info-item">
            <ArtSvgIcon icon="ri:user-line" class="info-icon" />
            <span class="username-text">{{ userInfo.username }}</span>
            <div class="roles">
              <ElTag
                v-for="role in userInfo.roles"
                :key="role"
                type="info"
                effect="light"
                class="role-tag"
              >
                {{ getRoleName(role) }}
              </ElTag>
            </div>
            <ElLink type="primary" class="edit-link" @click="showPasswordDrawer = true">
              修改密码
            </ElLink>
          </div>
          <div class="info-item">
            <ArtSvgIcon icon="ri:mail-line" class="info-icon" />
            <span>{{ userInfo.email || '-' }}</span>
            <ElLink type="primary" class="edit-link" @click="showEmailDrawer = true"> 修改 </ElLink>
          </div>
          <div class="info-item">
            <ArtSvgIcon icon="ri:phone-line" class="info-icon" />
            <span>{{ userInfo.phone || '-' }}</span>
            <ElLink type="primary" class="edit-link" @click="showPhoneDrawer = true"> 修改 </ElLink>
          </div>
        </div>
      </div>

      <ElDivider v-if="isFarmer && farmerInfo" class="farmer-divider" />

      <div v-if="isFarmer && farmerInfo" class="farmer-info">
        <div class="section-title">
          <span>农户信息</span>
        </div>
        <div class="info-item">
          <ArtSvgIcon icon="ri:user-line" class="info-icon" />
          <span class="info-label">真实姓名：</span>
          <span>{{ farmerInfo.realName || '-' }}</span>
        </div>
        <div class="info-item">
          <ArtSvgIcon icon="ri:id-card-line" class="info-icon" />
          <span class="info-label">身份证号：</span>
          <span>{{ maskIdCard(farmerInfo.idCard) }}</span>
        </div>
        <div class="info-item">
          <ArtSvgIcon icon="ri:map-pin-line" class="info-icon" />
          <span class="info-label">详细地址：</span>
          <span>{{ formatFullAddress(farmerInfo) }}</span>
        </div>
        <div class="info-item">
          <ArtSvgIcon icon="ri:shield-check-line" class="info-icon" />
          <span class="info-label">认证状态：</span>
          <ElTag :type="getFarmerStatusType(farmerInfo.status)" size="small">
            {{ getFarmerStatusText(farmerInfo.status) }}
          </ElTag>
        </div>
        <div class="info-item">
          <ArtSvgIcon icon="ri:time-line" class="info-icon" />
          <span class="info-label">认证时间：</span>
          <span>{{ farmerInfo.authTime || '-' }}</span>
        </div>
      </div>
    </ElCard>

    <PasswordDrawer v-model:visible="showPasswordDrawer" @success="handlePasswordSuccess" />

    <EmailDrawer
      v-model:visible="showEmailDrawer"
      :email="userInfo.email || ''"
      @success="handleEmailSuccess"
    />

    <PhoneDrawer
      v-model:visible="showPhoneDrawer"
      :phone="userInfo.phone || ''"
      @success="handlePhoneSuccess"
    />

    <AvatarDrawer
      v-model:visible="showAvatarDrawer"
      :current-avatar="userInfo.avatar"
      @success="handleAvatarSuccess"
    />
  </div>
</template>

<script setup lang="ts">
  import { useUserStore } from '@/store/modules/user'
  import { fetchCurrentFarmer } from '@/api/farmer'
  import { FarmerStatus } from '@/types/api/farmer'
  import { ROLE_CODE } from '@/utils/constants/role'
  import { getAvatarUrl, DEFAULT_AVATAR } from '@/utils/avatar'
  import PasswordDrawer from './modules/password-drawer.vue'
  import EmailDrawer from './modules/email-drawer.vue'
  import PhoneDrawer from './modules/phone-drawer.vue'
  import AvatarDrawer from './modules/avatar-drawer.vue'

  defineOptions({ name: 'UserCenter' })

  const userStore = useUserStore()
  const { getUserInfo: userInfo } = storeToRefs(userStore)

  const showPasswordDrawer = ref(false)
  const showEmailDrawer = ref(false)
  const showPhoneDrawer = ref(false)
  const showAvatarDrawer = ref(false)
  const farmerInfo = ref<Api.Farmer.FarmerInfo | null>(null)

  const avatarUrl = computed(() => getAvatarUrl(userInfo.value.avatar))

  const isFarmer = computed(() => userInfo.value.roles?.includes(ROLE_CODE.FARMER) ?? false)

  const ROLE_NAMES: Record<string, string> = {
    SUPER: '超级管理员',
    ADMIN: '管理员',
    CONSUMER: '消费者',
    FARMER: '农户'
  }

  const FARMER_STATUS_TEXT: Record<number, string> = {
    [FarmerStatus.PENDING]: '未认证',
    [FarmerStatus.AUDITING]: '待审核',
    [FarmerStatus.APPROVED]: '已认证',
    [FarmerStatus.FAILED]: '认证失败',
    [FarmerStatus.DISABLED]: '已禁用'
  }

  const FARMER_STATUS_TYPE: Record<number, 'info' | 'warning' | 'success' | 'danger'> = {
    [FarmerStatus.PENDING]: 'info',
    [FarmerStatus.AUDITING]: 'warning',
    [FarmerStatus.APPROVED]: 'success',
    [FarmerStatus.FAILED]: 'danger',
    [FarmerStatus.DISABLED]: 'danger'
  }

  const getRoleName = (role: string): string => {
    return ROLE_NAMES[role] || role
  }

  const getFarmerStatusText = (status: FarmerStatus): string => {
    return FARMER_STATUS_TEXT[status] || '未知'
  }

  const getFarmerStatusType = (status: FarmerStatus): 'info' | 'warning' | 'success' | 'danger' => {
    return FARMER_STATUS_TYPE[status] || 'info'
  }

  const maskIdCard = (idCard: string): string => {
    if (!idCard || idCard.length < 8) return idCard || '-'
    return idCard.substring(0, 4) + '****' + idCard.substring(idCard.length - 4)
  }

  const formatFullAddress = (farmer: Api.Farmer.FarmerInfo): string => {
    const parts = [farmer.province, farmer.city, farmer.district, farmer.detailAddress].filter(
      Boolean
    )
    return parts.join(' ') || '-'
  }

  const loadFarmerInfo = async () => {
    if (!isFarmer.value) return
    try {
      const data = await fetchCurrentFarmer()
      farmerInfo.value = data
    } catch (error) {
      console.error('获取农户信息失败:', error)
    }
  }

  onMounted(() => {
    loadFarmerInfo()
  })

  const handleAvatarClick = (): void => {
    showAvatarDrawer.value = true
  }

  const handleAvatarSuccess = async (): Promise<void> => {
    showAvatarDrawer.value = false
    await userStore.getUserInfoAction()
  }

  const handlePasswordSuccess = (): void => {
    showPasswordDrawer.value = false
  }

  const handleEmailSuccess = async (): Promise<void> => {
    showEmailDrawer.value = false
    await userStore.getUserInfoAction()
  }

  const handlePhoneSuccess = async (): Promise<void> => {
    showPhoneDrawer.value = false
    await userStore.getUserInfoAction()
  }
</script>

<style lang="scss" scoped>
  .user-center-page {
    .profile-card {
      .profile-header {
        display: flex;
        align-items: center;
        padding: 30px 20px;

        .avatar-section {
          position: relative;
          width: 120px;
          height: 120px;
          margin-right: 40px;
          cursor: pointer;
          flex-shrink: 0;

          .avatar {
            width: 100%;
            height: 100%;
            border-radius: 50%;
            border: 4px solid var(--el-color-primary-light-5);
          }

          .avatar-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background-color: rgba(0, 0, 0, 0.5);
            opacity: 0;
            transition: opacity 0.3s;
            color: #fff;

            .camera-icon {
              font-size: 24px;
              margin-bottom: 4px;
            }

            span {
              font-size: 12px;
            }
          }

          &:hover .avatar-overlay {
            opacity: 1;
          }
        }

        .user-info {
          flex: 1;

          .info-item {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
            font-size: 14px;
            color: var(--art-gray-600);

            .info-icon {
              font-size: 16px;
              margin-right: 8px;
              color: var(--art-gray-500);
            }

            .username-text {
              font-weight: 600;
              color: var(--art-gray-800);
            }

            .roles {
              display: flex;
              gap: 4px;
              margin-left: 4px;

              .role-tag {
                font-size: 12px;
              }
            }

            .edit-link {
              margin-left: 10px;
              font-size: 14px;
            }
          }
        }
      }

      .farmer-divider {
        margin: 0 20px 20px 180px;
        width: calc(100% - 200px);
      }

      .farmer-info {
        padding: 0 20px 20px 180px;

        .section-title {
          margin-bottom: 16px;
          font-size: 15px;
          font-weight: 600;
          color: var(--el-text-color-primary);
        }

        .info-item {
          display: flex;
          align-items: center;
          margin-bottom: 10px;
          font-size: 14px;
          color: var(--art-gray-600);

          .info-icon {
            font-size: 16px;
            margin-right: 8px;
            color: var(--art-gray-500);
          }

          .info-label {
            color: var(--art-gray-500);
          }
        }
      }
    }
  }

  @media (max-width: 768px) {
    .user-center-page {
      .profile-card {
        .profile-header {
          flex-direction: column;
          text-align: center;

          .avatar-section {
            margin-right: 0;
            margin-bottom: 24px;
          }

          .user-info {
            .info-item {
              justify-content: center;
            }
          }
        }

        .farmer-divider {
          margin: 0 20px 20px;
        }

        .farmer-info {
          padding: 0 20px 20px;

          .section-title {
            text-align: center;
          }

          .info-item {
            justify-content: center;
          }
        }
      }
    }
  }
</style>
