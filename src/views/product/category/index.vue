<template>
  <div class="art-full-height">
    <CategorySearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    ></CategorySearch>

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
            <ElButton @click="showDialog('add')" v-ripple>新增分类</ElButton>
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

    <CategoryDialog
      v-model="dialogVisible"
      :dialog-type="dialogType"
      :category-data="currentCategoryData"
      @success="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetCategoryList, fetchDeleteCategory } from '@/api/system-manage'
  import CategorySearch from './modules/category-search.vue'
  import CategoryDialog from './modules/category-dialog.vue'
  import { ElMessageBox } from 'element-plus'

  defineOptions({ name: 'Category' })

  type CategoryListItem = Api.SystemManage.CategoryListItem

  const searchForm = ref({
    categoryName: undefined,
    parentName: undefined
  })

  const showSearchBar = ref(false)

  const dialogVisible = ref(false)
  const currentCategoryData = ref<CategoryListItem | undefined>(undefined)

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
      apiFn: fetchGetCategoryList,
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
          prop: 'categoryName',
          label: '分类名称',
          minWidth: 150
        },
        {
          prop: 'parentName',
          label: '父类名称',
          minWidth: 150
        },
        {
          prop: 'sort',
          label: '排序',
          minWidth: 100
        },
        {
          prop: 'createdTime',
          label: '创建时间',
          minWidth: 180,
          sortable: true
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
                onClick: () => deleteCategory(row)
              })
            ])
        }
      ]
    }
  })

  const dialogType = ref<'add' | 'edit'>('add')

  const showDialog = (type: 'add' | 'edit', row?: CategoryListItem) => {
    dialogVisible.value = true
    dialogType.value = type
    currentCategoryData.value = row
  }

  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    getData()
  }

  const deleteCategory = (row: CategoryListItem) => {
    ElMessageBox.confirm(`确定删除分类"${row.categoryName}"吗？此操作不可恢复！`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        await fetchDeleteCategory(row.id)
        ElMessage.success('删除成功')
        refreshData()
      })
      .catch(() => {
        ElMessage.info('已取消删除')
      })
  }
</script>
