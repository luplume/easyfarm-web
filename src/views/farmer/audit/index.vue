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

    <!-- 农户审核抽屉 -->
    <FarmerAuditDrawer
      v-model="auditDrawerVisible"
      :farmer-data="currentFarmerData"
      @success="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetFarmerList } from '@/api/system-manage'
  import FarmerSearch from './modules/farmer-search.vue'
  import FarmerAuditDrawer from './modules/farmer-audit-drawer.vue'
  import { ElTag } from 'element-plus'
  import { FARMER_STATUS } from '@/utils'

  defineOptions({ name: 'Farmer' })

  type FarmerListItem = Api.SystemManage.FarmerItem

  const defaultStatusList = [FARMER_STATUS.AUDITING, FARMER_STATUS.FAILED]

  const searchForm = ref({
    realName: undefined,
    idCard: undefined,
    address: undefined,
    statusList: defaultStatusList
  })

  const showSearchBar = ref(false)

  const auditDrawerVisible = ref(false)
  const currentFarmerData = ref<FarmerListItem | undefined>(undefined)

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
      apiFn: fetchGetFarmerList,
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
              1: { type: 'info', text: '待审核' },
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
          prop: 'remark',
          label: '备注',
          minWidth: 150,
          showOverflowTooltip: true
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
          width: 120,
          fixed: 'right',
          formatter: (row) =>
            h(
              'div',
              {
                class: 'flex items-center'
              },
              [
                ...(row.status === 0 || row.status === 1
                  ? [
                      h(ArtButtonTable, {
                        type: 'edit',
                        icon: 'ri:menu-search-line',
                        onClick: () => showAuditDrawer(row)
                      })
                    ]
                  : [])
              ]
            )
        }
      ]
    },
    hooks: {
      resetFormCallback: () => {
        searchForm.value.statusList = defaultStatusList
      }
    }
  })

  /** 打开审核抽屉 */
  const showAuditDrawer = (row?: FarmerListItem) => {
    auditDrawerVisible.value = true
    currentFarmerData.value = row
  }

  /** 搜索处理 */
  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }
</script>
