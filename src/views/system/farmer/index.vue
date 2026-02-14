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

    <!-- 农户认证弹窗 -->
    <FarmerAuthDialog
      v-model="authDialogVisible"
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
  import FarmerAuthDialog from './modules/farmer-auth-dialog.vue'
  import { ElTag } from 'element-plus'

  defineOptions({ name: 'Farmer' })

  type FarmerListItem = Api.SystemManage.FarmerItem

  // 搜索表单
  const searchForm = ref({
    realName: undefined,
    idCard: undefined,
    farmName: undefined,
    farmAddress: undefined,
    authStatus: undefined
  })

  const showSearchBar = ref(false)

  const authDialogVisible = ref(false)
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
    // 核心配置
    core: {
      apiFn: fetchGetFarmerList,
      apiParams: {
        current: 1,
        size: 10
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
          prop: 'farmName',
          label: '农场名称',
          minWidth: 150,
          showOverflowTooltip: true
        },
        {
          prop: 'farmAddress',
          label: '农场地址',
          minWidth: 200,
          showOverflowTooltip: true
        },
        {
          prop: 'authStatus',
          label: '认证状态',
          width: 120,
          formatter: (row) => {
            const statusConfig = {
              0: { type: 'info', text: '未认证' },
              1: { type: 'warning', text: '审核中' },
              2: { type: 'success', text: '已认证' },
              3: { type: 'danger', text: '认证失败' }
            }[row.authStatus] || { type: 'info', text: '未知' }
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
          width: 120,
          fixed: 'right',
          formatter: (row) =>
            h('div', {
              class: 'flex items-center'
            }, [
              ...(row.authStatus === 0 || row.authStatus === 1
                ? [
                    h(ArtButtonTable, {
                      type: 'edit',
                      icon: 'ri:id-card-line',
                      onClick: () => showAuthDialog(row)
                    })
                  ]
                : [])
            ])
        }
      ]
    }
  })

  const showAuthDialog = (row?: FarmerListItem) => {
    authDialogVisible.value = true
    currentFarmerData.value = row
  }

  /**
   * 搜索处理
   * @param params 搜索参数
   */
  const handleSearch = (params: Record<string, any>) => {
    // 搜索参数赋值
    Object.assign(searchParams, params)
    getData()
  }
</script>