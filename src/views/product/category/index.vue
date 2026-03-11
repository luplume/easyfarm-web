<template>
  <div class="art-full-height">
    <CategorySearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="handleReset"
    ></CategorySearch>

    <ElCard
      class="art-table-card"
      shadow="never"
      :style="{ 'margin-top': showSearchBar ? '12px' : '0' }"
    >
      <ArtTableHeader
        v-model:columns="columnChecks"
        v-model:showSearchBar="showSearchBar"
        :loading="isTreeView ? treeLoading : loading"
        @refresh="handleRefresh"
      >
        <template #left>
          <ElSpace wrap>
            <ElButton @click="showDialog('add')" v-ripple>新增分类</ElButton>
            <ElButton @click="toggleView" v-ripple>
              {{ isTreeView ? '列表视图' : '树形视图' }}
            </ElButton>
            <ElButton v-if="isTreeView" @click="toggleExpand" v-ripple>
              {{ isExpanded ? '收起全部' : '展开全部' }}
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        ref="tableRef"
        :loading="isTreeView ? treeLoading : loading"
        :data="tableData"
        :columns="columns"
        :pagination="isTreeView ? undefined : pagination"
        :tree-props="isTreeView ? { children: 'children', hasChildren: 'hasChildren' } : undefined"
        :default-expand-all="false"
        row-key="id"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>
    </ElCard>

    <ProductDrawer
      v-model="dialogVisible"
      :dialog-type="dialogType"
      :category-data="currentCategoryData"
      @success="handleRefresh"
    />
  </div>
</template>

<script setup lang="ts">
  import { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetCategoryList, fetchDeleteCategory, fetchGetCategoryTree } from '@/api/product'
  import ArtButtonMore from '@/components/core/forms/art-button-more/index.vue'
  import CategorySearch from './modules/category-search.vue'
  import ProductDrawer from './modules/product-drawer.vue'
  import { ElMessageBox } from 'element-plus'

  defineOptions({ name: 'Category' })

  type CategoryListItem = Api.Product.CategoryListItem

  const searchForm = ref({
    categoryName: undefined
  })

  const showSearchBar = ref(false)
  const isTreeView = ref(false)
  const isExpanded = ref(false)
  const tableRef = ref()
  const treeData = ref<CategoryListItem[]>([])
  const searchKeyword = ref('')
  const treeLoading = ref(false)

  const dialogVisible = ref(false)
  const currentCategoryData = ref<CategoryListItem | undefined>(undefined)

  const {
    columns: baseColumns,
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
          width: 80,
          fixed: 'right',
          formatter: (row) =>
            h('div', [
              h(ArtButtonMore, {
                list: [
                  {
                    key: 'addChild',
                    label: '新增子分类',
                    icon: 'ri:add-line'
                  },
                  {
                    key: 'edit',
                    label: '编辑分类',
                    icon: 'ri:edit-2-line'
                  },
                  {
                    key: 'delete',
                    label: '删除分类',
                    icon: 'ri:delete-bin-4-line',
                    color: '#f56c6c'
                  }
                ],
                onClick: (item: ButtonMoreItem) => buttonMoreClick(item, row)
              })
            ])
        }
      ]
    }
  })

  const columns = computed(() => {
    if (isTreeView.value) {
      return baseColumns.value.filter(
        (col: any) => col.type !== 'index' && col.prop !== 'parentName'
      )
    }
    return baseColumns.value
  })

  /** 深度克隆对象 */
  const deepClone = <T,>(obj: T): T => {
    if (obj === null || typeof obj !== 'object') return obj
    if (obj instanceof Date) return new Date(obj) as T
    if (Array.isArray(obj)) return obj.map((item) => deepClone(item)) as T
    const cloned = {} as T
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        cloned[key] = deepClone(obj[key])
      }
    }
    return cloned
  }

  /** 递归过滤树形数据，匹配分类名称 */
  const filterTreeData = (items: CategoryListItem[], keyword: string): CategoryListItem[] => {
    const results: CategoryListItem[] = []
    const searchName = keyword.toLowerCase().trim()

    for (const item of items) {
      const nameMatch = !searchName || item.categoryName?.toLowerCase().includes(searchName)

      if (item.children?.length) {
        const matchedChildren = filterTreeData(item.children, keyword)
        if (matchedChildren.length > 0) {
          const clonedItem = deepClone(item)
          clonedItem.children = matchedChildren
          results.push(clonedItem)
          continue
        }
      }

      if (nameMatch) {
        results.push(deepClone(item))
      }
    }

    return results
  }

  /** 表格数据，根据视图模式返回列表或树形数据 */
  const tableData = computed(() => {
    if (isTreeView.value) {
      if (!searchKeyword.value.trim()) {
        return treeData.value
      }
      return filterTreeData(treeData.value, searchKeyword.value)
    }
    return data.value
  })

  /** 加载树形分类数据 */
  const loadTreeData = async () => {
    treeLoading.value = true
    try {
      const result = await fetchGetCategoryTree()
      treeData.value = result || []
    } catch (error) {
      console.error('加载分类树失败:', error)
      treeData.value = []
    } finally {
      treeLoading.value = false
    }
  }

  /** 切换列表/树形视图 */
  const toggleView = async () => {
    isTreeView.value = !isTreeView.value
    if (isTreeView.value) {
      await loadTreeData()
    } else {
      getData()
    }
  }

  /** 展开/收起所有树节点 */
  const toggleExpand = () => {
    isExpanded.value = !isExpanded.value
    nextTick(() => {
      if (tableRef.value?.elTableRef && treeData.value) {
        const processRows = (rows: CategoryListItem[]) => {
          rows.forEach((row) => {
            if (row.children?.length) {
              tableRef.value.elTableRef.toggleRowExpansion(row, isExpanded.value)
              processRows(row.children)
            }
          })
        }
        processRows(treeData.value)
      }
    })
  }

  const dialogType = ref<'add' | 'edit' | 'addChild'>('add')

  /** 打开新增/编辑分类抽屉 */
  const showDialog = (type: 'add' | 'edit' | 'addChild', row?: CategoryListItem) => {
    dialogType.value = type
    currentCategoryData.value = row
    dialogVisible.value = true
  }

  /** 更多按钮点击处理 */
  const buttonMoreClick = (item: ButtonMoreItem, row: CategoryListItem) => {
    switch (item.key) {
      case 'addChild':
        showDialog('addChild', row)
        break
      case 'edit':
        showDialog('edit', row)
        break
      case 'delete':
        deleteCategory(row)
        break
    }
  }

  /** 展开搜索结果的所有父节点 */
  const expandSearchResults = () => {
    nextTick(() => {
      if (tableRef.value?.elTableRef && searchKeyword.value.trim()) {
        const expandRows = (rows: CategoryListItem[]) => {
          rows.forEach((row) => {
            if (row.children?.length) {
              tableRef.value.elTableRef.toggleRowExpansion(row, true)
              expandRows(row.children)
            }
          })
        }
        expandRows(tableData.value)
        isExpanded.value = true
      }
    })
  }

  /** 处理搜索 */
  const handleSearch = (params: Record<string, any>) => {
    Object.assign(searchParams, params)
    searchKeyword.value = params.categoryName || ''
    if (isTreeView.value) {
      loadTreeData().then(() => {
        expandSearchResults()
      })
    } else {
      getData()
    }
  }

  /** 重置搜索条件 */
  const handleReset = () => {
    searchKeyword.value = ''
    searchForm.value.categoryName = undefined
    resetSearchParams()
  }

  /** 刷新数据，根据当前视图模式刷新对应数据 */
  const handleRefresh = async () => {
    if (isTreeView.value) {
      await loadTreeData()
    } else {
      refreshData()
    }
  }

  /** 删除分类 */
  const deleteCategory = (row: CategoryListItem) => {
    ElMessageBox.confirm(`确定删除分类"${row.categoryName}"吗？此操作不可恢复！`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        await fetchDeleteCategory(row.id)
        ElMessage.success('删除成功')
        handleRefresh()
      })
      .catch(() => {
        ElMessage.info('已取消删除')
      })
  }
</script>
