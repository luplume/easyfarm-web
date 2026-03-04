<template>
  <div class="farmer-intro-page">
    <ArtBasicBanner
      title="成为农户，开启您的农产品销售之旅"
      subtitle="加入平台，将您的优质农产品直接销售给消费者，享受更多专属权益"
      :button-config="bannerButtonConfig"
      height="14rem"
      box-style="!bg-gradient-to-r from-green-500 to-emerald-600"
      @button-click="handleApply"
    />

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

    <div class="apply-section">
      <ElCard class="apply-card" shadow="hover">
        <div class="apply-content">
          <div class="apply-info">
            <h3 class="apply-title">立即申请成为农户</h3>
            <p class="apply-desc">
              {{
                isFarmer
                  ? '您已是认证农户，可以享受所有专属权益'
                  : '提交申请后，我们将在1-3个工作日内完成审核'
              }}
            </p>
          </div>
          <div class="apply-action">
            <ElButton
              v-if="!isFarmer"
              type="primary"
              size="large"
              :icon="SubmitIcon"
              @click="handleApply"
            >
              立即申请
            </ElButton>
            <ElButton v-else type="success" size="large" :icon="SuccessIcon" disabled>
              已认证农户
            </ElButton>
          </div>
        </div>
      </ElCard>
    </div>

    <FarmerAuthDrawer v-model="authDrawerVisible" @success="handleAuthSuccess" />
  </div>
</template>

<script setup lang="ts">
  import { Promotion, CircleCheck } from '@element-plus/icons-vue'
  import FarmerAuthDrawer from '@/views/farmer/intro/modules/farmer-auth-drawer.vue'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'

  defineOptions({ name: 'FarmerIntro' })

  const userStore = useUserStore()
  const isFarmer = computed(() => userStore.info?.roles?.includes(ROLE_CODE.FARMER) ?? false)

  const SubmitIcon = Promotion
  const SuccessIcon = CircleCheck

  const authDrawerVisible = ref(false)

  const bannerButtonConfig = computed(() => ({
    show: !isFarmer.value,
    text: '立即申请',
    color: '#fff',
    textColor: '#16a34a',
    radius: '8px'
  }))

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
  }
</script>

<style scoped lang="scss">
  .farmer-intro-page {
    padding-bottom: 40px;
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
