<template>
  <ElDialog
    v-model="visible"
    title="商品详情"
    width="700px"
    align-center
    @close="handleClose"
  >
    <ElDescriptions :column="2" border>
      <ElDescriptionsItem label="商品名称">{{ productData?.productName }}</ElDescriptionsItem>
      <ElDescriptionsItem label="商品分类">{{ productData?.categoryName }}</ElDescriptionsItem>
      <ElDescriptionsItem label="农户名称">{{ productData?.farmerName || '无' }}</ElDescriptionsItem>
      <ElDescriptionsItem label="店铺名称">{{ productData?.shopName || '无' }}</ElDescriptionsItem>
      <ElDescriptionsItem label="商品价格">¥{{ productData?.price }}</ElDescriptionsItem>
      <ElDescriptionsItem label="库存数量">{{ productData?.stock }}</ElDescriptionsItem>
      <ElDescriptionsItem label="上架状态">
        <ElTag :type="productData?.status === 1 ? 'success' : 'info'">
          {{ productData?.status === 1 ? '已上架' : '已下架' }}
        </ElTag>
      </ElDescriptionsItem>
      <ElDescriptionsItem label="创建时间">{{ productData?.createdTime }}</ElDescriptionsItem>
      <ElDescriptionsItem label="更新时间">{{ productData?.updatedTime }}</ElDescriptionsItem>
      <ElDescriptionsItem label="商品描述" :span="2">{{ productData?.description || '暂无描述' }}</ElDescriptionsItem>
      <ElDescriptionsItem label="封面图片" :span="2">
        <ElImage
          v-if="productData?.coverImage"
          :src="productData.coverImage"
          :preview-src-list="[productData.coverImage]"
          style="width: 150px; height: 150px"
          fit="cover"
        />
        <span v-else>暂无图片</span>
      </ElDescriptionsItem>
      <ElDescriptionsItem v-if="sliderImageList.length > 0" label="轮播图片" :span="2">
        <div class="flex flex-wrap gap-2">
          <ElImage
            v-for="(img, index) in sliderImageList"
            :key="index"
            :src="img"
            :preview-src-list="sliderImageList"
            style="width: 100px; height: 100px"
            fit="cover"
          />
        </div>
      </ElDescriptionsItem>
    </ElDescriptions>

    <template #footer>
      <ElButton @click="handleClose">关闭</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  type ProductListItem = Api.SystemManage.ProductListItem

  interface Props {
    modelValue: boolean
    productData?: ProductListItem
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    productData: undefined
  })

  const emit = defineEmits<Emits>()

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  const sliderImageList = computed(() => {
    if (!props.productData?.sliderImages) return []
    try {
      const images = JSON.parse(props.productData.sliderImages)
      return Array.isArray(images) ? images : []
    } catch {
      return []
    }
  })

  const handleClose = () => {
    visible.value = false
  }
</script>
