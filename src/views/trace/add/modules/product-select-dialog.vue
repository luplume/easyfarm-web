<template>
  <ElDialog
    v-model="visible"
    title="选择商品"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="product-select-dialog">
      <ElForm :inline="true" class="search-form">
        <ElFormItem label="商品名称">
          <ElInput
            v-model="searchParams.productName"
            placeholder="请输入商品名称"
            clearable
            style="width: 200px"
          />
        </ElFormItem>
        <ElFormItem label="商品分类">
          <ElSelect
            v-model="searchParams.categoryId"
            placeholder="请选择分类"
            clearable
            style="width: 150px"
          >
            <ElOption
              v-for="category in categoryList"
              :key="category.id"
              :label="category.categoryName"
              :value="category.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem>
          <ElButton type="primary" @click="handleSearch">搜索</ElButton>
          <ElButton @click="handleReset">重置</ElButton>
        </ElFormItem>
      </ElForm>

      <div
        v-if="loading"
        v-loading="loading"
        element-loading-text="加载中..."
        style="min-height: 200px"
      >
      </div>

      <div v-else-if="productList.length === 0" class="empty-data">
        <ElEmpty description="暂无商品数据" />
      </div>

      <div v-else>
        <ElTable
          :data="productList"
          highlight-current-row
          @current-change="handleCurrentChange"
          style="width: 100%"
          max-height="400px"
        >
          <ElTableColumn type="index" label="序号" width="60" />
          <ElTableColumn label="商品信息" min-width="250">
            <template #default="{ row }">
              <div class="product-info">
                <ElImage
                  :src="row.coverImage"
                  fit="cover"
                  style="width: 50px; height: 50px; border-radius: 4px; margin-right: 12px"
                />
                <div class="product-detail">
                  <div class="product-name">{{ row.productName }}</div>
                  <div class="product-code">编码: {{ row.productCode }}</div>
                </div>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="categoryName" label="分类" width="120" />
          <ElTableColumn label="价格" width="100">
            <template #default="{ row }"> ¥{{ row.price }} </template>
          </ElTableColumn>
          <ElTableColumn prop="stock" label="库存" width="80" />
          <ElTableColumn label="状态" width="80">
            <template #default="{ row }">
              <ElTag :type="row.status === 1 ? 'success' : 'info'">
                {{ row.status === 1 ? '上架' : '下架' }}
              </ElTag>
            </template>
          </ElTableColumn>
        </ElTable>

        <ElPagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
          style="margin-top: 16px; justify-content: flex-end"
        />
      </div>
    </div>

    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" @click="handleConfirm" :disabled="!selectedProduct"> 确定 </ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ref, reactive, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchGetProductList, fetchGetCategoryTree } from '@/api/product'
  import type { ProductListItem } from '@/types/api/product'

  interface Props {
    modelValue: boolean
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    select: [product: ProductListItem]
  }>()

  const visible = ref(props.modelValue)
  const loading = ref(false)
  const selectedProduct = ref<ProductListItem | null>(null)
  const productList = ref<ProductListItem[]>([])
  const categoryList = ref<any[]>([])

  const searchParams = reactive({
    productName: '',
    categoryId: undefined as number | undefined
  })

  const pagination = reactive({
    current: 1,
    size: 10,
    total: 0
  })

  watch(
    () => props.modelValue,
    (val) => {
      visible.value = val
      if (val) {
        loadProducts()
        loadCategories()
      }
    },
    { immediate: true }
  )

  watch(visible, (val) => {
    emit('update:modelValue', val)
  })

  const loadCategories = async () => {
    try {
      const res = await fetchGetCategoryTree()
      if (res) {
        categoryList.value = res
      }
    } catch (error) {
      console.error('加载分类失败:', error)
    }
  }

  const loadProducts = async () => {
    loading.value = true

    try {
      const params = {
        current: pagination.current,
        size: pagination.size,
        productName: searchParams.productName || undefined,
        categoryId: searchParams.categoryId,
        status: 1,
        currentRole: 'FARMER'
      }

      const res = await fetchGetProductList(params)

      if (res) {
        const data = res

        if (data.records && Array.isArray(data.records)) {
          productList.value = data.records

          if (data.total !== undefined) {
            pagination.total = data.total
          } else if (data.pages && data.size) {
            pagination.total = data.pages * data.size
          } else {
            pagination.total = data.records.length
          }
        } else if (Array.isArray(data)) {
          productList.value = data
          pagination.total = data.length
        }
      }
    } catch (error) {
      console.error('加载商品列表失败:', error)
      ElMessage.error('加载商品列表失败')
    } finally {
      loading.value = false
    }
  }

  const handleSearch = () => {
    pagination.current = 1
    loadProducts()
  }

  const handleReset = () => {
    searchParams.productName = ''
    searchParams.categoryId = undefined
    pagination.current = 1
    loadProducts()
  }

  const handleSizeChange = (size: number) => {
    pagination.size = size
    loadProducts()
  }

  const handlePageChange = (page: number) => {
    pagination.current = page
    loadProducts()
  }

  const handleCurrentChange = (row: ProductListItem | null) => {
    selectedProduct.value = row
  }

  const handleConfirm = () => {
    if (!selectedProduct.value) {
      ElMessage.warning('请选择一个商品')
      return
    }
    emit('select', selectedProduct.value)
    handleClose()
  }

  const handleClose = () => {
    visible.value = false
    selectedProduct.value = null
  }
</script>

<style scoped lang="scss">
  .product-select-dialog {
    .search-form {
      margin-bottom: 16px;
    }

    .product-info {
      display: flex;
      align-items: center;

      .product-detail {
        flex: 1;

        .product-name {
          font-weight: 500;
          margin-bottom: 4px;
        }

        .product-code {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .empty-data {
      padding: 40px 0;
    }
  }
</style>
