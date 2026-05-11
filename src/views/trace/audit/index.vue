<template>
  <div class="art-full-height">
    <TraceAuditSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="handleReset"
    />

    <ElCard
      class="art-table-card"
      shadow="never"
      :style="{ 'margin-top': showSearchBar ? '12px' : '0' }"
    >
      <ArtTableHeader
        v-model:columns="columnChecks"
        v-model:showSearchBar="showSearchBar"
        :loading="loading"
        @refresh="refreshData"
      >
        <template #left>
          <div class="audit-status-tabs">
            <div
              v-for="tab in auditTabs"
              :key="tab.value"
              class="audit-status-tab"
              :class="{ active: searchParams.auditStatus === tab.value }"
              @click="handleTabChange(tab.value)"
            >
              <span class="tab-label">{{ tab.label }}</span>
            </div>
          </div>
        </template>
      </ArtTableHeader>

      <ArtTable
        class="trace-audit-table"
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />
    </ElCard>

    <ElDialog
      v-model="auditDialogVisible"
      title="审核溯源"
      width="800px"
      :close-on-click-modal="false"
    >
      <div v-loading="detailLoading">
        <div v-if="traceDetail" class="audit-trace-info">
          <div class="info-card">
            <div class="info-card-title">基本信息</div>
            <div class="info-card-body">
              <div class="info-item">
                <span class="info-label">溯源码</span>
                <span class="info-value">
                  <ElTag type="primary" size="small">{{ traceDetail.traceCode }}</ElTag>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">商品名称</span>
                <span class="info-value">{{ traceDetail.productName || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">商品编号</span>
                <span class="info-value">{{ traceDetail.productCode || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">生产批次</span>
                <span class="info-value">{{ traceDetail.batchNo || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">农户</span>
                <span class="info-value">{{ traceDetail.farmerName || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">提交时间</span>
                <span class="info-value">{{ traceDetail.createdTime || '暂无' }}</span>
              </div>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-title">产地信息</div>
            <div class="info-card-body">
              <div class="info-item">
                <span class="info-label">产地名称</span>
                <span class="info-value">{{ traceDetail.origin?.originName || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">详细地址</span>
                <span class="info-value">{{ traceDetail.origin?.originAddress || '暂无' }}</span>
              </div>
              <div class="info-item" v-if="traceDetail.origin?.originLocation">
                <span class="info-label">产地位置</span>
                <span class="info-value">{{ traceDetail.origin?.originLocation }}</span>
              </div>
              <div v-if="traceDetail.origin?.originImages?.length" class="info-item full-width">
                <span class="info-label">产地照片</span>
                <div class="images-list">
                  <ElImage
                    v-for="(img, index) in traceDetail.origin?.originImages"
                    :key="index"
                    :src="img"
                    :preview-src-list="traceDetail.origin?.originImages"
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
                <span class="info-value">{{ traceDetail.plant?.plantMethod || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">播种日期</span>
                <span class="info-value">{{ traceDetail.plant?.sowDate || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">收获日期</span>
                <span class="info-value">{{ traceDetail.plant?.harvestDate || '暂无' }}</span>
              </div>
              <div class="info-item full-width" v-if="traceDetail.plant?.fertilizer">
                <span class="info-label">肥料使用情况</span>
                <span class="info-value">{{ traceDetail.plant?.fertilizer }}</span>
              </div>
              <div class="info-item full-width" v-if="traceDetail.plant?.pesticide">
                <span class="info-label">农药使用情况</span>
                <span class="info-value">{{ traceDetail.plant?.pesticide }}</span>
              </div>
            </div>
          </div>

          <div class="info-card" v-if="traceDetail.remark">
            <div class="info-card-title">备注说明</div>
            <div class="info-card-body">
              <div class="info-item full-width">
                <span class="info-label">备注内容</span>
                <span class="info-value">{{ traceDetail.remark }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="audit-form">
          <ElForm :model="auditForm" label-width="100px">
            <ElFormItem label="审核结果" required>
              <ElRadioGroup v-model="auditForm.auditStatus">
                <ElRadio :value="1">审核通过</ElRadio>
                <ElRadio :value="2">审核拒绝</ElRadio>
              </ElRadioGroup>
            </ElFormItem>
            <ElFormItem label="审核备注">
              <ElInput
                v-model="auditForm.auditRemark"
                type="textarea"
                :rows="3"
                placeholder="请输入审核备注（选填）"
              />
            </ElFormItem>
          </ElForm>
        </div>
      </div>
      <template #footer>
        <ElButton @click="auditDialogVisible = false">取消</ElButton>
        <ElButton type="primary" :loading="auditLoading" @click="handleAuditSubmit">
          确定
        </ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, h } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElTag, ElButton, ElMessage } from 'element-plus'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import ArtButtonMore, { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetTraceList, fetchAuditTrace, fetchGetTraceById } from '@/api/trace'
  import TraceAuditSearch from './modules/trace-audit-search.vue'

  defineOptions({ name: 'TraceAudit' })

  const router = useRouter()

  type TraceListItem = Api.Trace.TraceListItem
  type TraceDetail = Api.Trace.TraceDetail

  const showSearchBar = ref(false)

  const searchForm = ref({
    traceCode: undefined,
    productName: undefined,
    farmerName: undefined,
    auditStatus: 0
  })

  const auditTabs = computed(() => [
    { label: '待审核', value: 0 },
    { label: '审核通过', value: 1 },
    { label: '审核拒绝', value: 2 }
  ])

  const auditDialogVisible = ref(false)
  const auditLoading = ref(false)
  const detailLoading = ref(false)
  const currentRow = ref<TraceListItem | null>(null)
  const traceDetail = ref<TraceDetail | null>(null)
  const auditForm = ref({
    auditStatus: 1,
    auditRemark: ''
  })

  const getAuditStatusTag = (status: number) => {
    const statusMap: Record<number, { type: any; text: string }> = {
      0: { type: 'warning', text: '待审核' },
      1: { type: 'success', text: '审核通过' },
      2: { type: 'danger', text: '审核拒绝' }
    }
    return statusMap[status] || { type: 'info', text: '未知' }
  }

  const handleView = (row: TraceListItem) => {
    router.push(`/trace/detail/${row.id}`)
  }

  const handleAudit = async (row: TraceListItem) => {
    currentRow.value = row
    auditForm.value = {
      auditStatus: 1,
      auditRemark: ''
    }
    traceDetail.value = null
    auditDialogVisible.value = true

    try {
      detailLoading.value = true
      const res = await fetchGetTraceById(row.id)
      if (res && res.origin?.originImages && typeof res.origin.originImages === 'string') {
        try {
          res.origin.originImages = JSON.parse(res.origin.originImages)
        } catch {
          res.origin.originImages = []
        }
      }
      traceDetail.value = res
    } catch (error) {
      ElMessage.error('加载溯源详情失败')
    } finally {
      detailLoading.value = false
    }
  }

  const handleAuditSubmit = async () => {
    if (!currentRow.value) return

    try {
      auditLoading.value = true
      await fetchAuditTrace({
        id: currentRow.value.id,
        auditStatus: auditForm.value.auditStatus,
        auditRemark: auditForm.value.auditRemark
      })
      ElMessage.success('审核成功')
      auditDialogVisible.value = false
      getData()
    } catch {
      ElMessage.error('审核失败')
    } finally {
      auditLoading.value = false
    }
  }

  const handleTabChange = (value: number) => {
    searchParams.auditStatus = value
    searchForm.value.auditStatus = value
    getData()
  }

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    searchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchGetTraceList,
      apiParams: {
        current: 1,
        size: 10,
        auditStatus: 0
      },
      columnsFactory: () => [
        {
          type: 'index',
          label: '序号',
          width: 60
        },
        {
          prop: 'traceCode',
          label: '溯源码',
          width: 150,
          formatter: (row) =>
            h('span', { class: 'font-mono text-primary' }, row.traceCode || '暂无')
        },
        {
          prop: 'productInfo',
          label: '商品信息',
          minWidth: 200,
          formatter: (row) =>
            h('div', { class: 'flex flex-col gap-1' }, [
              h('div', { class: 'font-medium text-gray-900' }, row.productName || '未知商品'),
              h(
                'div',
                { class: 'text-gray-500 text-sm' },
                `编码: ${row.productCode || row.productId || '暂无'}`
              )
            ])
        },
        {
          prop: 'batchNo',
          label: '生产批次',
          width: 150,
          formatter: (row) => row.batchNo || '暂无'
        },
        {
          prop: 'farmerName',
          label: '农户',
          width: 120,
          formatter: (row) => row.farmerName || '未知'
        },
        {
          prop: 'auditStatus',
          label: '审核状态',
          width: 100,
          formatter: (row) => {
            const { type, text } = getAuditStatusTag(row.auditStatus)
            return h(ElTag, { type }, () => text)
          }
        },
        {
          prop: 'createdTime',
          label: '提交时间',
          width: 180,
          sortable: true
        },
        {
          prop: 'operation',
          label: '操作',
          width: 120,
          fixed: 'right',
          formatter: (row) => {
            const menuItems: ButtonMoreItem[] = [
              {
                key: 'view',
                label: '查看',
                icon: 'ri:eye-line'
              }
            ]

            if (row.auditStatus === 0) {
              menuItems.push({
                key: 'audit',
                label: '审核',
                icon: 'ri:shield-check-line'
              })
            }

            if (menuItems.length < 3) {
              return h('div', { class: 'flex items-center gap-2' }, [
                h(ArtButtonTable, {
                  type: 'view',
                  onClick: () => handleView(row)
                }),
                row.auditStatus === 0
                  ? h(ArtButtonTable, {
                      type: 'edit',
                      label: '审核',
                      onClick: () => handleAudit(row)
                    })
                  : null
              ])
            }

            return h(ArtButtonMore, {
              list: menuItems,
              onClick: (item: ButtonMoreItem) => {
                if (item.key === 'view') {
                  handleView(row)
                } else if (item.key === 'audit') {
                  handleAudit(row)
                }
              }
            })
          }
        }
      ]
    }
  })

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }

  const handleReset = () => {
    searchForm.value = {
      traceCode: undefined,
      productName: undefined,
      farmerName: undefined,
      auditStatus: 0
    }
    resetSearchParams()
    searchParams.auditStatus = 0
  }
</script>

<style scoped lang="scss">
  .trace-audit-table {
    :deep(.text-primary) {
      color: var(--el-color-primary);
    }
  }

  .audit-status-tabs {
    display: inline-flex;
    align-items: center;
    background-color: #f5f7fa;
    border-radius: 8px;
    padding: 4px;
    gap: 4px;
  }

  .audit-status-tab {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 16px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    color: #606266;
    transition: all 0.2s ease;
    user-select: none;

    &:hover {
      color: #303133;
    }

    &.active {
      background-color: #fff;
      color: #303133;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
      font-weight: 500;
    }
  }

  .audit-trace-info {
    max-height: 55vh;
    overflow-y: auto;
    padding-right: 8px;
  }

  .audit-form {
    margin-top: 20px;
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
</style>
