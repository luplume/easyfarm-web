<template>
  <div class="trace-detail art-full-height">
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
          <div class="info-card">
            <div class="info-card-title">基本信息</div>
            <div class="info-card-body">
              <div class="info-item">
                <span class="info-label">溯源码</span>
                <span class="info-value">
                  <ElTag type="primary" size="small">{{ traceData.traceCode }}</ElTag>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">商品名称</span>
                <span class="info-value">{{ traceData.productName || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">商品编号</span>
                <span class="info-value">{{ traceData.productCode || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">生产批次</span>
                <span class="info-value">{{ traceData.batchNo || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">农户</span>
                <span class="info-value">{{ traceData.farmerName || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">创建时间</span>
                <span class="info-value">{{ traceData.createdTime || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">更新时间</span>
                <span class="info-value">{{ traceData.updatedTime || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">审核状态</span>
                <span class="info-value">
                  <ElTag :type="getAuditStatusType(traceData.auditStatus)" size="small">
                    {{ getAuditStatusText(traceData.auditStatus) }}
                  </ElTag>
                </span>
              </div>
              <div class="info-item" v-if="traceData.auditStatus === 2 && traceData.auditRemark">
                <span class="info-label">拒绝原因</span>
                <span class="info-value">{{ traceData.auditRemark }}</span>
              </div>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-title">产地信息</div>
            <div class="info-card-body">
              <div class="info-item">
                <span class="info-label">产地名称</span>
                <span class="info-value">{{ traceData.origin?.originName || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">详细地址</span>
                <span class="info-value">{{ traceData.origin?.originAddress || '暂无' }}</span>
              </div>
              <div class="info-item" v-if="traceData.origin?.originLocation">
                <span class="info-label">产地位置</span>
                <span class="info-value">{{ traceData.origin?.originLocation }}</span>
              </div>
              <div v-if="traceData.origin?.originImages?.length" class="info-item full-width">
                <span class="info-label">产地照片</span>
                <div class="images-list">
                  <ElImage
                    v-for="(img, index) in traceData.origin?.originImages"
                    :key="index"
                    :src="img"
                    :preview-src-list="traceData.origin?.originImages"
                    fit="cover"
                    class="preview-img"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-title">种植信息</div>
            <div class="info-card-body">
              <div class="info-item">
                <span class="info-label">种植方式</span>
                <span class="info-value">{{ traceData.plant?.plantMethod || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">播种日期</span>
                <span class="info-value">{{ traceData.plant?.sowDate || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">收获日期</span>
                <span class="info-value">{{ traceData.plant?.harvestDate || '暂无' }}</span>
              </div>
              <div class="info-item full-width" v-if="traceData.plant?.fertilizer">
                <span class="info-label">肥料使用情况</span>
                <span class="info-value">{{ traceData.plant?.fertilizer }}</span>
              </div>
              <div class="info-item full-width" v-if="traceData.plant?.pesticide">
                <span class="info-label">农药使用情况</span>
                <span class="info-value">{{ traceData.plant?.pesticide }}</span>
              </div>
            </div>
          </div>

          <div class="info-card" v-if="traceData.remark">
            <div class="info-card-title">备注说明</div>
            <div class="info-card-body">
              <div class="info-item full-width">
                <span class="info-label">备注内容</span>
                <span class="info-value">{{ traceData.remark }}</span>
              </div>
            </div>
          </div>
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
      if (res) {
        if (res.origin?.originImages && typeof res.origin.originImages === 'string') {
          try {
            res.origin.originImages = JSON.parse(res.origin.originImages)
          } catch {
            res.origin.originImages = []
          }
        }
        traceData.value = res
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
    .detail-card {
      flex: 1;
      display: flex;
      flex-direction: column;
      border-radius: calc(var(--custom-radius) / 2 + 2px) !important;

      :deep(.el-card__body) {
        flex: 1;
        overflow-y: auto;
      }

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
      background: #f8fafc;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 16px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .info-card-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 12px;
    }

    .info-card-body {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px 24px;
    }

    .info-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;

      &.full-width {
        grid-column: span 2;
      }
    }

    .info-label {
      flex-shrink: 0;
      width: 80px;
      font-size: 13px;
      color: #909399;
    }

    .info-value {
      flex: 1;
      font-size: 14px;
      color: #303133;
      word-break: break-all;

      &.text-danger {
        color: var(--el-color-danger);
      }
    }

    .images-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      flex: 1;
    }

    .preview-img {
      width: 80px;
      height: 80px;
      border-radius: 8px;
      cursor: pointer;
      border: 1px solid #e4e7ed;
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
