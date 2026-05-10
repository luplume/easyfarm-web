<template>
  <div class="art-full-height">
    <ProductAuditSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    ></ProductAuditSearch>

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

    <ProductAuditDialog
      v-model="dialogVisible"
      :product-data="currentProductData"
      @success="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetProductList } from '@/api/product'
  import ProductAuditSearch from './modules/product-audit-search.vue'
  import ProductAuditDialog from './modules/product-audit-dialog.vue'
  import { ElTag, ElImage, ElTooltip } from 'element-plus'
  import { ROLE_CODE } from '@/utils/constants/role'

  defineOptions({ name: 'ProductAudit' })

  type ProductListItem = Api.Product.ProductListItem

  const searchForm = ref({
    productName: undefined,
    categoryId: undefined,
    farmerName: undefined,
    auditStatus: undefined
  })

  const showSearchBar = ref(false)

  const dialogVisible = ref(false)
  const currentProductData = ref<ProductListItem | undefined>(undefined)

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
      apiFn: fetchGetProductList,
      apiParams: {
        current: 1,
        size: 10,
        currentRole: ROLE_CODE.ADMIN
      },
      columnsFactory: () => [
        {
          type: 'index',
          label: '序号',
          width: 80
        },
        {
          prop: 'imageUrl',
          label: '商品图片',
          width: 100,
          formatter: (row) =>
            h('div', [
              h(ElImage, {
                src: row.imageUrl,
                previewSrcList: [row.imageUrl],
                style: { width: '60px', height: '60px' },
                fit: 'cover'
              })
            ])
        },
        {
          prop: 'productName',
          label: '商品名称',
          minWidth: 150,
          showOverflowTooltip: true
        },
        {
          prop: 'categoryName',
          label: '商品分类',
          minWidth: 120,
          formatter: (row) =>
            h(
              ElTooltip,
              {
                content: row.categoryPath || row.categoryName,
                placement: 'top'
              },
              () => h('span', row.categoryName)
            )
        },
        {
          prop: 'farmerName',
          label: '农户名称',
          minWidth: 120
        },
        {
          prop: 'price',
          label: '商品价格',
          width: 120,
          formatter: (row) => `¥${row.price}/${row.unit}`
        },
        {
          prop: 'stock',
          label: '库存',
          width: 80
        },
        {
          prop: 'auditStatus',
          label: '审核状态',
          width: 100,
          formatter: (row) => {
            const statusConfig = {
              0: { type: 'warning', text: '待审核' },
              1: { type: 'success', text: '审核通过' },
              2: { type: 'danger', text: '审核拒绝' }
            }[row.auditStatus] || { type: 'info', text: '未知' }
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
          width: 100,
          fixed: 'right',
          formatter: (row) =>
            h('div', { class: 'flex items-center' }, [
              ...(row.auditStatus === 0
                ? [
                    h(ArtButtonTable, {
                      type: 'edit',
                      icon: 'ri:checkbox-circle-line',
                      onClick: () => showAuditDialog(row)
                    })
                  ]
                : [])
            ])
        }
      ]
    }
  })

  const showAuditDialog = (row?: ProductListItem) => {
    dialogVisible.value = true
    currentProductData.value = row
  }

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }
</script>
