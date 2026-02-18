<template>
  <div class="art-full-height">
    <ProductSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    ></ProductSearch>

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

    <ProductDetailDialog
      v-model="dialogVisible"
      :product-data="currentProductData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetProductList } from '@/api/system-manage'
  import ProductSearch from './modules/product-search.vue'
  import ProductDetailDialog from './modules/product-detail-dialog.vue'
  import { ElTag, ElImage, ElTooltip } from 'element-plus'

  defineOptions({ name: 'Product' })

  type ProductListItem = Api.SystemManage.ProductListItem

  const searchForm = ref({
    productName: undefined,
    categoryId: undefined,
    status: undefined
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
        size: 10
      },
      columnsFactory: () => [
        {
          type: 'index',
          label: '序号',
          width: 80
        },
        {
          prop: 'coverImage',
          label: '商品图片',
          width: 100,
          formatter: (row) =>
            h('div', [
              h(ElImage, {
                src: row.coverImage,
                previewSrcList: [row.coverImage],
                style: { width: '60px', height: '60px' },
                fit: 'cover',
                previewTeleported: true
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
          prop: 'shopName',
          label: '店铺名称',
          minWidth: 120
        },
        {
          prop: 'price',
          label: '商品价格',
          width: 120,
          formatter: (row) => `¥${row.price}`
        },
        {
          prop: 'stock',
          label: '库存',
          width: 80
        },
        {
          prop: 'status',
          label: '上架状态',
          width: 100,
          formatter: (row) => {
            const statusConfig = row.status === 1
              ? { type: 'success', text: '已上架' }
              : { type: 'info', text: '已下架' }
            return h(
              ElTag,
              { type: statusConfig.type as 'success' | 'info' },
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
              h(ArtButtonTable, {
                type: 'edit',
                icon: 'ri:eye-line',
                onClick: () => showDetailDialog(row)
              })
            ])
        }
      ]
    }
  })

  const showDetailDialog = (row?: ProductListItem) => {
    dialogVisible.value = true
    currentProductData.value = row
  }

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }
</script>
