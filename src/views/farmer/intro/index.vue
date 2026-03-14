<template>
  <div class="farmer-intro-page">
    <ArtBasicBanner
      title="成为农户，开启您的农产品销售之旅"
      subtitle="加入平台，将您的优质农产品直接销售给消费者，享受更多专属权益"
      :button-config="bannerButtonConfig"
      height="14rem"
      box-style="!bg-gradient-to-r from-green-500 to-emerald-600"
      @button-click="handleBannerClick"
    />

    <div v-if="farmerInfo && farmerInfo.status !== FarmerStatus.PENDING" class="status-section">
      <ElCard class="status-card" shadow="never">
        <div class="status-content">
          <div class="status-icon-wrapper">
            <ArtSvgIcon
              :icon="statusConfig.icon"
              class="text-3xl"
              :style="{ color: statusConfig.color }"
            />
          </div>
          <div class="status-info">
            <h3 class="status-title">{{ statusConfig.title }}</h3>
            <p class="status-desc">{{ statusConfig.description }}</p>
            <div v-if="farmerInfo.status === FarmerStatus.AUDITING" class="status-detail">
              <p><span class="label">真实姓名：</span>{{ farmerInfo.realName }}</p>
              <p><span class="label">身份证号：</span>{{ maskIdCard(farmerInfo.idCard) }}</p>
              <p
                ><span class="label">详细地址：</span>{{ farmerInfo.province }}{{ farmerInfo.city
                }}{{ farmerInfo.district }}{{ farmerInfo.detailAddress }}</p
              >
              <p><span class="label">提交时间：</span>{{ farmerInfo.updatedTime }}</p>
            </div>
            <div
              v-if="farmerInfo.status === FarmerStatus.FAILED"
              class="status-detail status-failed"
            >
              <p><span class="label">真实姓名：</span>{{ farmerInfo.realName }}</p>
              <p><span class="label">身份证号：</span>{{ maskIdCard(farmerInfo.idCard) }}</p>
              <p
                ><span class="label">详细地址：</span>{{ farmerInfo.province }}{{ farmerInfo.city
                }}{{ farmerInfo.district }}{{ farmerInfo.detailAddress }}</p
              >
              <p><span class="label">提交时间：</span>{{ farmerInfo.updatedTime }}</p>
              <p v-if="farmerInfo.remark" class="remark">
                <span class="label">拒绝原因：</span>{{ farmerInfo.remark }}
              </p>
            </div>
          </div>
          <div
            v-if="
              farmerInfo.status === FarmerStatus.AUDITING ||
              farmerInfo.status === FarmerStatus.FAILED
            "
            class="status-action"
          >
            <ElButton type="primary" :icon="SubmitIcon" @click="handleApply">
              {{ farmerInfo.status === FarmerStatus.AUDITING ? '修改申请' : '重新申请' }}
            </ElButton>
          </div>
        </div>
        <div v-if="farmerInfo.status === FarmerStatus.AUDITING" class="status-progress">
          <ElSteps :active="1" align-center>
            <ElStep title="提交申请" description="填写认证信息" />
            <ElStep title="平台审核" description="1-3个工作日" />
            <ElStep title="审核通过" description="开始经营" />
          </ElSteps>
        </div>
      </ElCard>
    </div>

    <div class="privilege-section">
      <h2 class="section-title">农户专属权益</h2>
      <p class="section-subtitle">成为认证农户，享受以下专属功能</p>

      <ElRow :gutter="20">
        <ElCol v-for="(item, index) in privileges" :key="index" :sm="24" :md="12" :lg="8">
          <div class="privilege-card">
            <div class="privilege-icon" :style="{ backgroundColor: item.bgColor }">
              <ArtSvgIcon :icon="item.icon" class="text-2xl" :style="{ color: item.iconColor }" />
            </div>
            <h3 class="privilege-title">{{ item.title }}</h3>
            <p class="privilege-desc">{{ item.description }}</p>
          </div>
        </ElCol>
      </ElRow>
    </div>

    <div class="process-section">
      <h2 class="section-title">申请流程</h2>
      <p class="section-subtitle">简单四步，快速成为认证农户</p>

      <div class="process-steps">
        <div v-for="(step, index) in steps" :key="index" class="process-step">
          <div class="step-number">{{ index + 1 }}</div>
          <div class="step-content">
            <h4 class="step-title">{{ step.title }}</h4>
            <p class="step-desc">{{ step.description }}</p>
          </div>
          <div v-if="index < steps.length - 1" class="step-arrow">
            <ArtSvgIcon icon="ri:arrow-right-line" class="text-xl text-gray-400" />
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="
        !farmerInfo ||
        farmerInfo.status === FarmerStatus.PENDING ||
        farmerInfo.status === FarmerStatus.FAILED
      "
      class="apply-section"
    >
      <ElCard class="apply-card" shadow="never">
        <div class="apply-content">
          <div class="apply-info">
            <h3 class="apply-title">立即申请成为农户</h3>
            <p class="apply-desc"> 提交申请后，我们将在1-3个工作日内完成审核 </p>
          </div>
          <div class="apply-action">
            <ElButton type="primary" size="large" :icon="SubmitIcon" @click="handleApply">
              立即申请
            </ElButton>
          </div>
        </div>
      </ElCard>
    </div>

    <FarmerAuthDrawer
      v-model="authDrawerVisible"
      :farmer-info="farmerInfo"
      @success="handleAuthSuccess"
    />
  </div>
</template>

<script setup lang="ts">
  import { Promotion } from '@element-plus/icons-vue'
  import FarmerAuthDrawer from '@/views/farmer/intro/modules/farmer-auth-drawer.vue'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'
  import { FarmerStatus } from '@/utils/constants/farmer'
  import { fetchCurrentFarmer } from '@/api/farmer'
  import { useRouter } from 'vue-router'

  const router = useRouter()

  defineOptions({ name: 'FarmerIntro' })

  const userStore = useUserStore()
  const isFarmer = computed(() => userStore.info?.roles?.includes(ROLE_CODE.FARMER) ?? false)

  const SubmitIcon = Promotion

  const authDrawerVisible = ref(false)
  const farmerInfo = ref<Api.Farmer.FarmerInfo | null>(null)
  const loading = ref(false)

  const statusConfig = computed(() => {
    if (!farmerInfo.value) return { title: '', description: '', icon: '', color: '' }

    const configs: Record<
      number,
      { title: string; description: string; icon: string; color: string }
    > = {
      [FarmerStatus.AUDITING]: {
        title: '认证申请审核中',
        description: '您的认证申请正在审核中，请耐心等待1-3个工作日',
        icon: 'ri:time-line',
        color: '#f97316'
      },
      [FarmerStatus.APPROVED]: {
        title: '认证已通过',
        description: '恭喜您已成为认证农户，可以享受所有专属权益',
        icon: 'ri:checkbox-circle-line',
        color: '#22c55e'
      },
      [FarmerStatus.FAILED]: {
        title: '认证未通过',
        description: '您的认证申请未通过审核，请查看原因后重新申请',
        icon: 'ri:close-circle-line',
        color: '#ef4444'
      },
      [FarmerStatus.DISABLED]: {
        title: '账户已禁用',
        description: '您的农户账户已被禁用，如有疑问请联系客服',
        icon: 'ri:forbid-line',
        color: '#6b7280'
      }
    }

    return configs[farmerInfo.value.status] || { title: '', description: '', icon: '', color: '' }
  })

  const maskIdCard = (idCard: string) => {
    if (!idCard || idCard.length < 18) return idCard
    return idCard.substring(0, 6) + '********' + idCard.substring(14)
  }

  const loadFarmerInfo = async () => {
    loading.value = true
    try {
      farmerInfo.value = await fetchCurrentFarmer()
    } catch (error) {
      console.error('获取农户信息失败:', error)
      farmerInfo.value = null
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    loadFarmerInfo()
  })

  const bannerButtonConfig = computed(() => {
    const isApproved = farmerInfo.value?.status === FarmerStatus.APPROVED
    const isAuditing = farmerInfo.value?.status === FarmerStatus.AUDITING

    if (isApproved) {
      return {
        show: true,
        text: '开设店铺',
        color: '#fff',
        textColor: '#16a34a',
        radius: '8px'
      }
    }

    return {
      show: !isFarmer.value && (!farmerInfo.value || !isAuditing),
      text: '立即申请',
      color: '#fff',
      textColor: '#16a34a',
      radius: '8px'
    }
  })

  const handleBannerClick = () => {
    if (farmerInfo.value?.status === FarmerStatus.APPROVED) {
      router.push('/shop/my-shop')
    } else {
      handleApply()
    }
  }

  const privileges = [
    {
      icon: 'ri:store-2-line',
      title: '开设店铺',
      description: '创建专属店铺，展示您的农场品牌和产品特色',
      bgColor: 'rgba(34, 197, 94, 0.1)',
      iconColor: '#22c55e'
    },
    {
      icon: 'ri:shopping-bag-line',
      title: '发布商品',
      description: '自由发布农产品，设置价格、库存和商品详情',
      bgColor: 'rgba(59, 130, 246, 0.1)',
      iconColor: '#3b82f6'
    },
    {
      icon: 'ri:truck-line',
      title: '订单管理',
      description: '管理订单发货，跟踪物流状态，处理售后问题',
      bgColor: 'rgba(249, 115, 22, 0.1)',
      iconColor: '#f97316'
    },
    {
      icon: 'ri:line-chart-line',
      title: '销售统计',
      description: '查看销售数据分析，了解热销产品和销售趋势',
      bgColor: 'rgba(139, 92, 246, 0.1)',
      iconColor: '#8b5cf6'
    },
    {
      icon: 'ri:customer-service-2-line',
      title: '客户沟通',
      description: '与消费者直接沟通，建立稳定的客户关系',
      bgColor: 'rgba(236, 72, 153, 0.1)',
      iconColor: '#ec4899'
    },
    {
      icon: 'ri:medal-line',
      title: '品牌认证',
      description: '获得平台认证标识，提升消费者信任度',
      bgColor: 'rgba(234, 179, 8, 0.1)',
      iconColor: '#eab308'
    }
  ]

  const steps = [
    {
      title: '提交申请',
      description: '填写真实姓名、身份证号、农场信息等资料'
    },
    {
      title: '上传证明',
      description: '上传农场经营证明或相关资质文件'
    },
    {
      title: '平台审核',
      description: '工作人员将在1-3个工作日内完成审核'
    },
    {
      title: '开始经营',
      description: '审核通过后即可开设店铺，发布商品'
    }
  ]

  const handleApply = () => {
    if (isFarmer.value) {
      ElMessage.info('您已是认证农户')
      return
    }
    authDrawerVisible.value = true
  }

  const handleAuthSuccess = () => {
    userStore.getUserInfoAction()
    loadFarmerInfo()
  }
</script>

<style scoped lang="scss">
  .farmer-intro-page {
    padding-bottom: 40px;
  }

  .status-section {
    margin-top: 24px;
  }

  .status-card {
    border-radius: 12px;
  }

  .status-content {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: flex-start;
  }

  .status-icon-wrapper {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    background: var(--el-fill-color-light);
    border-radius: 50%;
  }

  .status-info {
    flex: 1;
    min-width: 200px;

    .status-title {
      margin: 0 0 8px;
      font-size: 20px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .status-desc {
      margin: 0 0 12px;
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }

    .status-detail {
      padding: 12px;
      background: var(--el-fill-color-lighter);
      border-radius: 8px;

      p {
        margin: 0 0 4px;
        font-size: 13px;
        color: var(--el-text-color-regular);

        &:last-child {
          margin-bottom: 0;
        }
      }

      .label {
        color: var(--el-text-color-secondary);
      }

      .remark {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed var(--el-border-color-lighter);
        color: var(--el-color-danger);
      }
    }

    .status-failed {
      background: rgb(239 68 68 / 10%);
    }
  }

  .status-action {
    flex-shrink: 0;
  }

  .status-progress {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .privilege-section {
    margin-top: 30px;

    .section-title {
      margin: 0 0 8px;
      font-size: 22px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .section-subtitle {
      margin: 0 0 24px;
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }
  }

  .privilege-card {
    padding: 24px;
    margin-bottom: 20px;
    background: var(--el-bg-color);
    border-radius: 12px;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgb(0 0 0 / 8%);
    }

    .privilege-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      margin-bottom: 16px;
      border-radius: 12px;
    }

    .privilege-title {
      margin: 0 0 8px;
      font-size: 18px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .privilege-desc {
      margin: 0;
      font-size: 14px;
      line-height: 1.6;
      color: var(--el-text-color-secondary);
    }
  }

  .process-section {
    margin-top: 40px;

    .section-title {
      margin: 0 0 8px;
      font-size: 22px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .section-subtitle {
      margin: 0 0 24px;
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }
  }

  .process-steps {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 20px 0;
  }

  .process-step {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    text-align: center;

    .step-number {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
      font-size: 20px;
      font-weight: 600;
      color: #fff;
      background: linear-gradient(135deg, #22c55e, #16a34a);
      border-radius: 50%;
    }

    .step-content {
      max-width: 160px;

      .step-title {
        margin: 0 0 8px;
        font-size: 16px;
        font-weight: 600;
        color: var(--el-text-color-primary);
      }

      .step-desc {
        margin: 0;
        font-size: 13px;
        line-height: 1.5;
        color: var(--el-text-color-secondary);
      }
    }

    .step-arrow {
      position: absolute;
      top: 14px;
      right: -12px;
      display: none;
    }
  }

  @media (width >= 768px) {
    .process-step .step-arrow {
      display: block;
    }
  }

  .apply-section {
    margin-top: 40px;
  }

  .apply-card {
    border-radius: 12px;

    .apply-content {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .apply-info {
      .apply-title {
        margin: 0 0 8px;
        font-size: 20px;
        font-weight: 600;
        color: var(--el-text-color-primary);
      }

      .apply-desc {
        margin: 0;
        font-size: 14px;
        color: var(--el-text-color-secondary);
      }
    }

    .apply-action {
      flex-shrink: 0;
    }
  }
</style>
