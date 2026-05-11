<template>
  <div class="trace-detail">
    <ElCard shadow="never" class="detail-card">
      <template #header>
        <div class="card-header">
          <span class="title">溯源详情</span>
          <ElSpace>
            <ElButton type="primary" @click="downloadQRCode" v-if="traceData.qrCodeUrl">
              <ElIcon>
                <Download />
              </ElIcon>
              下载二维码
            </ElButton>
            <ElButton @click="goBack">返回</ElButton>
          </ElSpace>
        </div>
      </template>

      <ElRow :gutter="20">
        <ElCol :span="16">
          <ElCard shadow="hover" class="info-card">
            <template #header>
              <div class="section-title">基本信息</div>
            </template>
            <ElDescriptions :column="2" border>
              <ElDescriptionsItem label="溯源码">
                <ElTag type="primary" size="large">{{ traceData.traceCode }}</ElTag>
              </ElDescriptionsItem>
              <ElDescriptionsItem label="审核状态">
                <ElTag :type="getAuditStatusType(traceData.auditStatus)">
                  {{ getAuditStatusText(traceData.auditStatus) }}
                </ElTag>
              </ElDescriptionsItem>
              <ElDescriptionsItem label="商品名称">{{ traceData.productName }}</ElDescriptionsItem>
              <ElDescriptionsItem label="商品编号">{{ traceData.productCode }}</ElDescriptionsItem>
              <ElDescriptionsItem label="生产批次">{{ traceData.batchNo }}</ElDescriptionsItem>
              <ElDescriptionsItem label="农户">{{ traceData.farmerName }}</ElDescriptionsItem>
              <ElDescriptionsItem label="创建时间">{{ traceData.createdTime }}</ElDescriptionsItem>
              <ElDescriptionsItem label="更新时间">{{ traceData.updatedTime }}</ElDescriptionsItem>
            </ElDescriptions>
          </ElCard>

          <ElCard shadow="hover" class="info-card">
            <template #header>
              <div class="section-title">产地信息</div>
            </template>
            <ElDescriptions :column="1" border>
              <ElDescriptionsItem label="产地名称"
                >{{ traceData.origin?.originName }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="详细地址"
                >{{ traceData.origin?.originAddress }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="产地位置" v-if="traceData.origin?.originLocation">
                {{ traceData.origin?.originLocation }}
              </ElDescriptionsItem>
            </ElDescriptions>
            <div v-if="traceData.origin?.originImages?.length" class="image-section">
              <div class="image-title">产地环境照片</div>
              <ElImage
                v-for="(img, index) in traceData.origin?.originImages"
                :key="index"
                :src="img"
                :preview-src-list="traceData.origin?.originImages"
                fit="cover"
                class="origin-image"
              />
            </div>
          </ElCard>

          <ElCard shadow="hover" class="info-card">
            <template #header>
              <div class="section-title">种植信息</div>
            </template>
            <ElDescriptions :column="2" border>
              <ElDescriptionsItem label="种植方式"
                >{{ traceData.plant?.plantMethod }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="播种日期"
                >{{ traceData.plant?.sowDate }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="收获日期"
                >{{ traceData.plant?.harvestDate }}
              </ElDescriptionsItem>
            </ElDescriptions>
            <ElDescriptions :column="1" border v-if="traceData.plant?.fertilizer">
              <ElDescriptionsItem label="肥料使用情况"
                >{{ traceData.plant?.fertilizer }}
              </ElDescriptionsItem>
            </ElDescriptions>
            <ElDescriptions :column="1" border v-if="traceData.plant?.pesticide">
              <ElDescriptionsItem label="农药使用情况"
                >{{ traceData.plant?.pesticide }}
              </ElDescriptionsItem>
            </ElDescriptions>
          </ElCard>

          <ElCard shadow="hover" class="info-card" v-if="traceData.remark">
            <template #header>
              <div class="section-title">备注说明</div>
            </template>
            <div class="remark-content">{{ traceData.remark }}</div>
          </ElCard>
        </ElCol>

        <ElCol :span="8">
          <ElCard shadow="hover" class="qr-code-card">
            <template #header>
              <div class="section-title">溯源二维码</div>
            </template>
            <div class="qr-code-container">
              <div class="qr-code-wrapper" v-if="traceData.qrCodeUrl">
                <ElImage :src="traceData.qrCodeUrl" fit="contain" class="qr-code-image" />
                <div class="qr-code-text">
                  <div class="trace-code">溯源码：{{ traceData.traceCode }}</div>
                  <div class="scan-tip">扫描二维码查看溯源信息</div>
                </div>
              </div>
              <div v-else class="no-qr-code">
                <ElIcon :size="60" color="#ccc">
                  <Picture />
                </ElIcon>
                <div class="no-qr-text">暂无二维码</div>
              </div>
            </div>
          </ElCard>

          <ElCard shadow="hover" class="timeline-card">
            <template #header>
              <div class="section-title">溯源时间轴</div>
            </template>
            <ElTimeline>
              <ElTimelineItem
                v-for="(item, index) in timelineList"
                :key="index"
                :timestamp="item.time"
                placement="top"
                type="primary"
              >
                <ElCard shadow="hover">
                  <h4>{{ item.title }}</h4>
                  <p>{{ item.desc }}</p>
                </ElCard>
              </ElTimelineItem>
            </ElTimeline>
          </ElCard>
        </ElCol>
      </ElRow>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import { Download, Picture } from '@element-plus/icons-vue'
  import { fetchGetTraceById } from '@/api/trace'
  import type { TraceDetail } from '@/types/api/trace'

  defineOptions({ name: 'TraceDetail' })

  const route = useRoute()
  const router = useRouter()

  const traceData = ref<TraceDetail>({
    id: 0,
    traceCode: '',
    productId: 0,
    productName: '',
    productCode: '',
    batchNo: '',
    status: 0,
    auditStatus: 0,
    createdTime: '',
    updatedTime: '',
    farmerId: 0,
    farmerName: '',
    origin: {
      originName: '',
      originAddress: ''
    },
    plant: {
      plantMethod: '',
      sowDate: '',
      harvestDate: ''
    }
  })

  const timelineList = computed(() => {
    const list = []

    if (traceData.value.origin?.originName) {
      list.push({
        title: '产地',
        desc: traceData.value.origin?.originAddress,
        time: traceData.value.plant?.sowDate || ''
      })
    }

    if (traceData.value.plant?.sowDate) {
      list.push({
        title: '播种',
        desc: traceData.value.plant?.plantMethod,
        time: traceData.value.plant?.sowDate
      })
    }

    if (traceData.value.plant?.harvestDate) {
      list.push({
        title: '收获',
        desc: '机械化收割，自然晾晒',
        time: traceData.value.plant?.harvestDate
      })
    }

    return list
  })

  const getAuditStatusText = (status: number) => {
    const statusMap: Record<number, string> = {
      0: '待审核',
      1: '审核通过',
      2: '审核拒绝'
    }
    return statusMap[status] || '未知'
  }

  const getAuditStatusType = (status: number) => {
    const typeMap: Record<number, any> = {
      0: 'warning',
      1: 'success',
      2: 'danger'
    }
    return typeMap[status] || 'info'
  }

  const downloadQRCode = () => {
    if (!traceData.value.qrCodeUrl) {
      ElMessage.warning('暂无二维码可下载')
      return
    }

    const link = document.createElement('a')
    link.href = traceData.value.qrCodeUrl
    link.download = `溯源码_${traceData.value.traceCode}.png`
    link.click()
    ElMessage.success('二维码下载成功')
  }

  const goBack = () => {
    router.back()
  }

  const loadDetail = async () => {
    const id = route.params.id as string
    if (!id) {
      ElMessage.error('溯源ID不存在')
      goBack()
      return
    }

    try {
      const res = await fetchGetTraceById(Number(id))
      if (res.data) {
        if (res.data.origin?.originImages && typeof res.data.origin.originImages === 'string') {
          try {
            res.data.origin.originImages = JSON.parse(res.data.origin.originImages)
          } catch {
            res.data.origin.originImages = []
          }
        }
        traceData.value = res.data
      }
    } catch (error) {
      ElMessage.error('加载溯源详情失败')
      goBack()
    }
  }

  onMounted(() => {
    loadDetail()
  })
</script>

<style scoped lang="scss">
  .trace-detail {
    padding: 20px;

    .detail-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .title {
          font-size: 18px;
          font-weight: 600;
        }
      }
    }

    .info-card {
      margin-bottom: 20px;

      &:last-child {
        margin-bottom: 0;
      }

      .section-title {
        font-size: 16px;
        font-weight: 600;
      }

      .image-section {
        margin-top: 20px;

        .image-title {
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 12px;
          color: #606266;
        }

        .origin-image {
          width: 100px;
          height: 100px;
          margin-right: 10px;
          margin-bottom: 10px;
          border-radius: 4px;
          cursor: pointer;
        }
      }

      .remark-content {
        line-height: 1.6;
        color: #606266;
      }
    }

    .qr-code-card {
      margin-bottom: 20px;

      .section-title {
        font-size: 16px;
        font-weight: 600;
      }

      .qr-code-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 300px;

        .qr-code-wrapper {
          text-align: center;

          .qr-code-image {
            width: 200px;
            height: 200px;
            border: 1px solid #dcdfe6;
            border-radius: 4px;
          }

          .qr-code-text {
            margin-top: 16px;

            .trace-code {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              margin-bottom: 8px;
            }

            .scan-tip {
              font-size: 14px;
              color: #909399;
            }
          }
        }

        .no-qr-code {
          text-align: center;

          .no-qr-text {
            margin-top: 12px;
            font-size: 14px;
            color: #909399;
          }
        }
      }
    }

    .timeline-card {
      .section-title {
        font-size: 16px;
        font-weight: 600;
      }

      :deep(.el-timeline-item__timestamp) {
        font-size: 12px;
      }

      :deep(.el-card__body) {
        padding: 12px;

        h4 {
          margin: 0 0 8px 0;
          font-size: 14px;
          font-weight: 600;
        }

        p {
          margin: 0;
          font-size: 12px;
          color: #606266;
        }
      }
    }
  }
</style>
