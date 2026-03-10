<template>
  <div class="art-full-height">
    <FarmerSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    ></FarmerSearch>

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
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchFarmerPage, fetchToggleFarmerStatus } from '@/api/farmer'
  import FarmerSearch from './modules/farmer-search.vue'
  import { ElTag, ElMessageBox, ElMessage } from 'element-plus'
  import { FARMER_STATUS } from '@/utils'

  defineOptions({ name: 'Farmer' })
  const defaultStatusList = [FARMER_STATUS.APPROVED, FARMER_STATUS.DISABLED]

  const searchForm = ref({
    realName: undefined,
    idCard: undefined,
    address: undefined,
    statusList: defaultStatusList
  })

  const showSearchBar = ref(false)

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
      apiFn: fetchFarmerPage,
      apiParams: {
        current: 1,
        size: 10,
        statusList: defaultStatusList
      },
      columnsFactory: () => [
        {
          type: 'index',
          label: '序号',
          width: 80
        },
        {
          prop: 'realName',
          label: '真实姓名',
          minWidth: 120
        },
        {
          prop: 'idCard',
          label: '身份证号',
          minWidth: 180
        },
        {
          prop: 'address',
          label: '地址',
          minWidth: 300,
          showOverflowTooltip: true,
          formatter: (row) => {
            const parts = [row.province, row.city, row.district, row.detailAddress].filter(Boolean)
            return parts.join('')
          }
        },
        {
          prop: 'status',
          label: '状态',
          width: 120,
          formatter: (row) => {
            const statusConfig = {
              0: { type: 'info', text: '未认证' },
              1: { type: 'warning', text: '审核中' },
              2: { type: 'success', text: '已认证' },
              3: { type: 'danger', text: '认证失败' },
              4: { type: 'warning', text: '禁用' }
            }[row.status] || { type: 'info', text: '未知' }
            return h(
              ElTag,
              { type: statusConfig.type as 'success' | 'warning' | 'danger' | 'info' },
              () => statusConfig.text
            )
          }
        },
        {
          prop: 'createdTime',
          label: '创建日期',
          width: 180,
          sortable: true
        },
        {
          prop: 'operation',
          label: '操作',
          width: 80,
          fixed: 'right',
          formatter: (row) => {
            const isDisabled = row.status === FARMER_STATUS.DISABLED
            return h('div', [
              h(ArtButtonTable, {
                type: 'edit',
                icon: isDisabled ? 'ri:lock-unlock-line' : 'ri:lock-line',
                iconClass: isDisabled ? 'bg-success/12 text-success' : 'bg-warning/12 text-warning',
                onClick: () => handleToggleStatus(row)
              })
            ])
          }
        }
      ]
    },
    hooks: {
      resetFormCallback: () => {
        searchForm.value.statusList = defaultStatusList
      }
    }
  })

  /**
   * 搜索处理
   * @param params 搜索参数
   */
  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }

  /**
   * 切换农户状态（禁用/解禁）
   * @param row 农户信息
   */
  const handleToggleStatus = async (row: any) => {
    const isDisabled = row.status === FARMER_STATUS.DISABLED
    const action = isDisabled ? '解禁' : '禁用'

    try {
      await ElMessageBox.confirm(`确定要${action}农户"${row.realName}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })

      const newStatus = isDisabled ? FARMER_STATUS.APPROVED : FARMER_STATUS.DISABLED
      await fetchToggleFarmerStatus(row.id, { status: newStatus })

      ElMessage.success(`${action}成功`)
      await getData()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error(`${action}失败`)
      }
    }
  }
</script>
