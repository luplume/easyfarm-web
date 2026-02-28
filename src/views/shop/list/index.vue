<template>
  <div class="art-full-height">
    <ShopSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    ></ShopSearch>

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

    <ShopDetailDialog v-model="dialogVisible" :shop-data="currentShopData" />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetShopList } from '@/api/shop'
  import ShopSearch from './modules/shop-search.vue'
  import ShopDetailDialog from './modules/shop-detail-dialog.vue'
  import { ElTag, ElImage } from 'element-plus'

  defineOptions({ name: 'ShopList' })

  type ShopListItem = Api.Shop.ShopListItem

  const searchForm = ref({
    shopName: undefined,
    farmerName: undefined,
    status: undefined
  })

  const showSearchBar = ref(false)

  const dialogVisible = ref(false)
  const currentShopData = ref<ShopListItem | undefined>(undefined)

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
      apiFn: fetchGetShopList,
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
          prop: 'shopName',
          label: '店铺信息',
          minWidth: 280,
          formatter: (row) => {
            const addressParts = [row.province, row.city, row.district, row.detailAddress].filter(
              Boolean
            )
            const fullAddress = addressParts.join('') || '-'
            return h('div', { class: 'flex items-center' }, [
              h(ElImage, {
                src: row.avatar || 'https://picsum.photos/seed/shop/100/100',
                previewSrcList: [row.avatar || 'https://picsum.photos/seed/shop/100/100'],
                style: { width: '50px', height: '50px', borderRadius: '8px', flexShrink: '0' },
                fit: 'cover',
                previewTeleported: true
              }),
              h('div', { class: 'ml-3 flex flex-col' }, [
                h('span', { class: 'font-medium text-sm' }, row.shopName || '-'),
                h('span', { class: 'text-xs text-gray-500 mt-1' }, fullAddress)
              ])
            ])
          }
        },
        {
          prop: 'farmerName',
          label: '店主信息',
          minWidth: 180,
          formatter: (row) =>
            h('div', { class: 'flex flex-col' }, [
              h('span', { class: 'font-medium text-sm' }, row.farmerName || '-'),
              h('span', { class: 'text-xs text-gray-500 mt-1' }, row.phone || '-')
            ])
        },
        {
          prop: 'status',
          label: '状态',
          width: 100,
          formatter: (row) => {
            const statusConfig =
              row.status === 1
                ? { type: 'success', text: '营业中' }
                : { type: 'info', text: '休息中' }
            return h(
              ElTag,
              { type: statusConfig.type as 'success' | 'info' },
              () => statusConfig.text
            )
          }
        },
        {
          prop: 'openTime',
          label: '开店日期',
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
                type: 'view',
                onClick: () => showDetailDialog(row)
              })
            ])
        }
      ]
    }
  })

  const showDetailDialog = (row?: ShopListItem) => {
    currentShopData.value = row
    dialogVisible.value = true
  }

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }
</script>
