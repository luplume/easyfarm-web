<template>
  <div class="art-full-height">
    <DataSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    ></DataSearch>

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
            <ElButton @click="showDialog('add')" v-ripple>新增数据</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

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

    <DataDialog
      v-model="dialogVisible"
      :dialog-type="dialogType"
      :data-item="currentDataItem"
      @success="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetProductDataList, fetchDeleteProductData } from '@/api/product'
  import DataSearch from './modules/data-search.vue'
  import DataDialog from './modules/data-dialog.vue'
  import { ElMessageBox } from 'element-plus'

  defineOptions({ name: 'ProductData' })

  type ProductDataItem = Api.Product.ProductDataItem

  const searchForm = ref({
    productId: undefined as number | undefined,
    statDateStart: undefined as string | undefined,
    statDateEnd: undefined as string | undefined
  })

  const showSearchBar = ref(false)

  const dialogVisible = ref(false)
  const currentDataItem = ref<ProductDataItem | undefined>(undefined)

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
      apiFn: fetchGetProductDataList,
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
          prop: 'statDate',
          label: '统计日期',
          minWidth: 150,
          sortable: true
        },
        {
          prop: 'productName',
          label: '商品名称',
          minWidth: 150
        },
        {
          prop: 'salesVolume',
          label: '销量',
          minWidth: 120
        },
        {
          prop: 'pageViews',
          label: '浏览量',
          minWidth: 120
        },
        {
          prop: 'operation',
          label: '操作',
          width: 120,
          fixed: 'right',
          formatter: (row) =>
            h('div', [
              h(ArtButtonTable, {
                type: 'edit',
                onClick: () => showDialog('edit', row)
              }),
              h(ArtButtonTable, {
                type: 'delete',
                onClick: () => deleteData(row)
              })
            ])
        }
      ]
    }
  })

  const dialogType = ref<'add' | 'edit'>('add')

  const showDialog = (type: 'add' | 'edit', row?: ProductDataItem) => {
    dialogVisible.value = true
    dialogType.value = type
    currentDataItem.value = row
  }

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }

  const deleteData = (row: ProductDataItem) => {
    ElMessageBox.confirm(`确定删除该商品数据记录吗？此操作不可恢复！`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        await fetchDeleteProductData(row.id)
        ElMessage.success('删除成功')
        refreshData()
      })
      .catch(() => {
        ElMessage.info('已取消删除')
      })
  }
</script>
