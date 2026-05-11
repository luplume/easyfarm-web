<template>
  <div class="art-full-height">
    <TraceSearch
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
          <ElSpace wrap>
            <ElButton v-roles="ROLE_CODE.FARMER" @click="handleAdd" v-ripple>新增溯源</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        class="trace-table"
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onActivated } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElTag, ElButton, ElSpace, ElMessage, ElMessageBox } from 'element-plus'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import ArtButtonMore, { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetTraceList, fetchDeleteTrace, fetchSubmitTraceAudit } from '@/api/trace'
  import TraceSearch from './modules/trace-search.vue'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'

  defineOptions({ name: 'TraceList' })

  type TraceListItem = Api.Trace.TraceListItem

  const router = useRouter()
  const userStore = useUserStore()

  const currentRole = computed(() => {
    const roles = userStore.getUserInfo.roles
    if (Array.isArray(roles)) {
      if (roles.includes(ROLE_CODE.SUPER_ADMIN) || roles.includes(ROLE_CODE.ADMIN)) {
        return ROLE_CODE.ADMIN
      }
      if (roles.includes(ROLE_CODE.FARMER)) {
        return ROLE_CODE.FARMER
      }
    }
    return undefined
  })

  const isFarmer = computed(() => {
    const roles = userStore.getUserInfo.roles
    return Array.isArray(roles) && roles.includes(ROLE_CODE.FARMER)
  })

  const searchForm = ref({
    traceCode: undefined,
    productName: undefined,
    status: undefined,
    auditStatus: undefined
  })

  const showSearchBar = ref(false)

  const getAuditStatusTag = (status: number) => {
    const statusMap: Record<number, { type: any; text: string }> = {
      0: { type: 'warning', text: '待审核' },
      1: { type: 'success', text: '审核通过' },
      2: { type: 'danger', text: '审核拒绝' }
    }
    return statusMap[status] || { type: 'info', text: '未知' }
  }

  const getStatusTag = (status: number) => {
    const statusMap: Record<number, { type: any; text: string }> = {
      0: { type: 'info', text: '未发布' },
      1: { type: 'success', text: '已发布' },
      2: { type: 'warning', text: '已下架' }
    }
    return statusMap[status] || { type: 'info', text: '未知' }
  }

  const handleAdd = () => {
    router.push('/trace/add')
  }

  const handleView = (row: TraceListItem) => {
    router.push(`/trace/detail/${row.id}`)
  }

  const handleEdit = (row: TraceListItem) => {
    router.push({
      path: '/trace/add',
      query: { id: row.id }
    })
  }

  const handleDelete = async (row: TraceListItem) => {
    try {
      await ElMessageBox.confirm('确定要删除该溯源记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await fetchDeleteTrace(row.id)
      ElMessage.success('删除成功')
      getData()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('删除失败')
      }
    }
  }

  const handleSubmitAudit = async (row: TraceListItem) => {
    try {
      await ElMessageBox.confirm('确定要提交审核吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      })
      await fetchSubmitTraceAudit(row.id)
      ElMessage.success('提交成功')
      getData()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('提交失败')
      }
    }
  }

  const handleDownloadQRCode = (row: TraceListItem) => {
    if (!row.qrCodeUrl) {
      ElMessage.warning('暂无二维码可下载')
      return
    }

    const link = document.createElement('a')
    link.href = row.qrCodeUrl
    link.download = `溯源码_${row.traceCode}.png`
    link.click()
    ElMessage.success('二维码下载成功')
  }

  const handleOperationClick = (item: ButtonMoreItem, row: TraceListItem) => {
    switch (item.key) {
      case 'view':
        handleView(row)
        break
      case 'download':
        handleDownloadQRCode(row)
        break
      case 'audit':
        handleSubmitAudit(row)
        break
      case 'edit':
        handleEdit(row)
        break
      case 'delete':
        handleDelete(row)
        break
    }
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
        currentRole: currentRole.value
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
          prop: 'status',
          label: '状态',
          width: 100,
          formatter: (row) => {
            const { type, text } = getStatusTag(row.status)
            return h(ElTag, { type }, () => text)
          }
        },
        {
          prop: 'createdTime',
          label: '创建时间',
          width: 180,
          sortable: true
        },
        {
          prop: 'operation',
          label: '操作',
          width: 80,
          fixed: 'right',
          formatter: (row) => {
            const menuItems: ButtonMoreItem[] = [
              {
                key: 'view',
                label: '查看',
                icon: 'ri:eye-line'
              }
            ]

            if (row.qrCodeUrl) {
              menuItems.push({
                key: 'download',
                label: '下载二维码',
                icon: 'ri:qr-code-line'
              })
            }

            if (isFarmer.value && (row.auditStatus === 2 || row.auditStatus == null)) {
              menuItems.push({
                key: 'audit',
                label: '提交审核',
                icon: 'ri:send-plane-line'
              })
              menuItems.push({
                key: 'edit',
                label: '编辑',
                icon: 'ri:edit-line'
              })
              menuItems.push({
                key: 'delete',
                label: '删除',
                icon: 'ri:delete-bin-line',
                color: '#f56c6c'
              })
            }

            if (menuItems.length === 1) {
              return h(ArtButtonTable, {
                type: 'view',
                onClick: () => handleView(row)
              })
            }

            return h(ArtButtonMore, {
              list: menuItems,
              onClick: (item: ButtonMoreItem) => handleOperationClick(item, row)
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
      status: undefined,
      auditStatus: undefined
    }
    resetSearchParams()
  }

  onActivated(() => {
    getData()
  })
</script>

<style scoped lang="scss">
  .trace-table {
    :deep(.text-primary) {
      color: var(--el-color-primary);
    }
  }
</style>
