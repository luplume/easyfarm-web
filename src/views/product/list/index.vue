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
        <template #left>
          <ElSpace wrap>
            <ElButton v-roles="ROLE_CODE.FARMER" @click="showAddDrawer" v-ripple>新增商品</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        class="product-table"
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>
    </ElCard>

    <ProductEditDrawer
      v-model="dialogVisible"
      :product-data="currentProductData"
      @success="getData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import ArtSvgIcon from '@/components/core/base/art-svg-icon/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetProductList, fetchUpdateProduct } from '@/api/product'
  import ProductSearch from './modules/product-search.vue'
  import ProductEditDrawer from './modules/product-edit-drawer.vue'
  import { ElImage, ElPopover, ElInput, ElButton, ElSpace, ElSwitch, ElMessage } from 'element-plus'
  import { useUserStore } from '@/store/modules/user'
  import { ROLE_CODE } from '@/utils/constants/role'

  defineOptions({ name: 'Product' })

  type ProductListItem = Api.Product.ProductListItem

  const userStore = useUserStore()

  const isFarmer = computed(() => {
    const roles = userStore.getUserInfo.roles
    return Array.isArray(roles) && roles.includes(ROLE_CODE.FARMER)
  })

  const searchForm = ref({
    productCode: undefined,
    productName: undefined,
    categoryId: undefined,
    status: undefined
  })

  const showSearchBar = ref(false)

  const dialogVisible = ref(false)
  const currentProductData = ref<ProductListItem | undefined>(undefined)

  const editPopoverVisible = ref<Record<number, Record<string, boolean>>>({})
  const editValues = ref<Record<number, Record<string, string>>>({})
  const setPopoverVisible = (rowId: number, field: string, visible: boolean) => {
    if (!editPopoverVisible.value[rowId]) {
      editPopoverVisible.value[rowId] = {}
    }
    editPopoverVisible.value[rowId][field] = visible
  }

  const getEditValue = (rowId: number, field: string, defaultValue: string | number) => {
    if (!editValues.value[rowId]) {
      editValues.value[rowId] = {}
    }
    return editValues.value[rowId][field] ?? String(defaultValue)
  }

  const setEditValue = (rowId: number, field: string, value: string) => {
    if (!editValues.value[rowId]) {
      editValues.value[rowId] = {}
    }
    editValues.value[rowId][field] = value
  }

  const handleEditConfirm = async (row: ProductListItem, field: string) => {
    const value = getEditValue(row.id, field, (row as any)[field])
    const params: any = { id: row.id }

    if (field === 'productName') {
      params.productName = value
    } else if (field === 'productCode') {
      params.productCode = value
    } else if (field === 'price') {
      params.price = parseFloat(value)
      if (isNaN(params.price)) {
        ElMessage.warning('请输入有效的价格')
        return
      }
    } else if (field === 'stock') {
      params.stock = parseInt(value)
      if (isNaN(params.stock)) {
        ElMessage.warning('请输入有效的库存数量')
        return
      }
    }

    try {
      await fetchUpdateProduct(params)
      ElMessage.success('修改成功')
      setPopoverVisible(row.id, field, false)
      getData()
    } catch {
      ElMessage.error('修改失败')
    }
  }

  const handleEditCancel = (rowId: number, field: string) => {
    setPopoverVisible(rowId, field, false)
  }

  const handleStatusChange = async (row: ProductListItem, newStatus: number) => {
    try {
      await fetchUpdateProduct({ id: row.id, status: newStatus })
      ElMessage.success(newStatus === 1 ? '商品已上架' : '商品已下架')
      getData()
    } catch {
      ElMessage.error('状态修改失败')
      getData()
    }
  }

  const createEditPopover = (row: ProductListItem, field: string, iconElement: any) => {
    const fieldLabels: Record<string, string> = {
      productName: '商品名称',
      productCode: '商品编码',
      price: '价格',
      stock: '库存'
    }

    return h(
      ElPopover,
      {
        placement: 'top',
        width: 200,
        trigger: 'click',
        visible: editPopoverVisible.value[row.id]?.[field] ?? false,
        'onUpdate:visible': (visible: boolean) => {
          setPopoverVisible(row.id, field, visible)
          if (visible) {
            setEditValue(row.id, field, String((row as any)[field] || ''))
          }
        }
      },
      {
        reference: () => h('span', { onClick: (e: Event) => e.stopPropagation() }, [iconElement]),
        default: () =>
          h('div', { onClick: (e: Event) => e.stopPropagation() }, [
            h('div', { class: 'flex items-center gap-2 mb-2' }, [
              h(
                'div',
                { class: 'text-sm text-gray-600 whitespace-nowrap' },
                `${fieldLabels[field]}:`
              ),
              h(ElInput, {
                modelValue: getEditValue(row.id, field, (row as any)[field]),
                size: 'small',
                placeholder: `请输入`,
                style: 'width: 140px',
                onInput: (val: string) => setEditValue(row.id, field, val)
              })
            ]),
            h('div', { class: 'flex justify-end gap-2' }, [
              h(
                ElButton,
                {
                  size: 'small',
                  onClick: () => handleEditCancel(row.id, field)
                },
                () => '取消'
              ),
              h(
                ElButton,
                {
                  type: 'primary',
                  size: 'small',
                  onClick: () => handleEditConfirm(row, field)
                },
                () => '确定'
              )
            ])
          ])
      }
    )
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
      apiFn: fetchGetProductList,
      apiParams: {
        current: 1,
        size: 10
      },
      columnsFactory: () => [
        {
          type: 'index',
          label: '序号',
          width: 60
        },
        {
          prop: 'productInfo',
          label: '商品信息',
          minWidth: 280,
          formatter: (row) =>
            h('div', { class: 'flex items-center gap-3' }, [
              h(ElImage, {
                src: row.coverImage,
                previewSrcList: [row.coverImage],
                style: 'width: 50px; height: 50px; border-radius: 4px; flex-shrink: 0;',
                fit: 'cover',
                lazy: true,
                previewTeleported: true
              }),
              h('div', { class: 'flex flex-col gap-1' }, [
                h('div', { class: 'flex items-center gap-1 font-medium text-gray-900' }, [
                  h('span', row.productName),
                  isFarmer.value
                    ? createEditPopover(
                        row,
                        'productName',
                        h(ArtSvgIcon, {
                          icon: 'ri:edit-line',
                          class: 'edit-icon cursor-pointer text-gray-400 hover:text-gray-600'
                        })
                      )
                    : null
                ]),
                h('div', { class: 'flex items-center gap-1 font-medium text-gray-900' }, [
                  h('span', { class: 'text-gray-500' }, '编码:'),
                  h('span', row.productCode),
                  isFarmer.value
                    ? createEditPopover(
                        row,
                        'productCode',
                        h(ArtSvgIcon, {
                          icon: 'ri:edit-line',
                          class: 'edit-icon cursor-pointer text-gray-400 hover:text-gray-600'
                        })
                      )
                    : null
                ])
              ])
            ])
        },
        {
          prop: 'price',
          label: '价格',
          width: 120,
          formatter: (row) =>
            h('div', { class: 'flex items-center gap-1' }, [
              h('span', `¥${row.price}`),
              isFarmer.value
                ? createEditPopover(
                    row,
                    'price',
                    h(ArtSvgIcon, {
                      icon: 'ri:edit-line',
                      class: 'edit-icon cursor-pointer text-gray-400 hover:text-gray-600'
                    })
                  )
                : null
            ])
        },
        {
          prop: 'stock',
          label: '库存',
          width: 100,
          formatter: (row) =>
            h('div', { class: 'flex items-center gap-1' }, [
              h('span', row.stock),
              isFarmer.value
                ? createEditPopover(
                    row,
                    'stock',
                    h(ArtSvgIcon, {
                      icon: 'ri:edit-line',
                      class: 'edit-icon cursor-pointer text-gray-400 hover:text-gray-600'
                    })
                  )
                : null
            ])
        },
        {
          prop: 'status',
          label: '是否上架',
          width: 100,
          formatter: (row) => {
            return h(ElSwitch, {
              modelValue: row.status,
              activeValue: 1,
              inactiveValue: 0,
              onChange: (val: boolean | number | string) => handleStatusChange(row, val as number)
            })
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
          width: 100,
          fixed: 'right',
          formatter: (row) =>
            isFarmer.value
              ? h('div', { class: 'flex items-center' }, [
                  h(ArtButtonTable, {
                    type: 'edit',
                    onClick: () => showEditDrawer(row)
                  })
                ])
              : null
        }
      ]
    }
  })

  const showAddDrawer = () => {
    dialogVisible.value = true
    currentProductData.value = undefined
  }

  const showEditDrawer = (row?: ProductListItem) => {
    dialogVisible.value = true
    currentProductData.value = row
  }

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }
</script>

<style scoped>
  .product-table :deep(.edit-icon) {
    opacity: 0;
    transition: opacity 0.2s;
  }

  .product-table :deep(tr:hover .edit-icon) {
    opacity: 1;
  }
</style>
