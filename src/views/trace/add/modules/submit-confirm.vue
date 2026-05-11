<template>
  <div class="submit-confirm">
    <ElCard shadow="never" class="form-section">
      <template #header>
        <div class="card-header">
          <span class="title">提交确认</span>
        </div>
      </template>
      <ElAlert
        v-if="!formData.productId"
        title="提示"
        type="warning"
        :closable="false"
        show-icon
        class="alert-box"
      >
        <template #default>
          <p>请先选择要录入溯源的商品</p>
        </template>
      </ElAlert>
      <ElDescriptions v-else :column="2" border>
        <ElDescriptionsItem label="商品名称">{{ productInfo.productName }}</ElDescriptionsItem>
        <ElDescriptionsItem label="商品编号">{{ productInfo.productCode }}</ElDescriptionsItem>
        <ElDescriptionsItem label="生产批次">{{ formData.batchNo }}</ElDescriptionsItem>
        <ElDescriptionsItem label="商品分类">{{ productInfo.categoryName }}</ElDescriptionsItem>
        <ElDescriptionsItem label="产地">{{ formData.originInfo.originName }}</ElDescriptionsItem>
        <ElDescriptionsItem label="种植方式"
          >{{ formData.plantInfo.plantMethod }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="播种日期">{{ formData.plantInfo.sowDate }}</ElDescriptionsItem>
        <ElDescriptionsItem label="收获日期"
          >{{ formData.plantInfo.harvestDate }}
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <template v-if="formData.productId">
      <ElCard shadow="never" class="form-section">
        <template #header>
          <div class="card-header">
            <span class="title">信息确认</span>
          </div>
        </template>
        <ElAlert title="重要提示" type="warning" :closable="false" show-icon class="alert-box">
          <template #default>
            <p>
              请确认您填写的溯源信息真实有效，提交后将进入平台审核流程。审核通过后，消费者可通过溯源码查询该商品的完整溯源信息。</p
            >
          </template>
        </ElAlert>

        <ElCheckbox v-model="agreed" class="agreement-checkbox">
          我确认以上信息真实有效，并同意平台审核
        </ElCheckbox>
      </ElCard>

      <ElCard shadow="never" class="form-section">
        <template #header>
          <div class="card-header">
            <span class="title">溯源时间轴预览</span>
          </div>
        </template>
        <ElTimeline>
          <ElTimelineItem
            v-for="(item, index) in timelineList"
            :key="index"
            :timestamp="item.time"
            placement="top"
            :type="item.active ? 'primary' : 'info'"
          >
            <ElCard shadow="hover">
              <h4>{{ item.title }}</h4>
              <p>{{ item.desc }}</p>
            </ElCard>
          </ElTimelineItem>
        </ElTimeline>
      </ElCard>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchGetProductById } from '@/api/product'
  import type { TraceAddParams } from '@/types/api/trace'

  interface Props {
    formData: TraceAddParams
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    submit: []
  }>()

  const agreed = ref(false)

  const productInfo = ref({
    productName: '',
    productCode: '',
    categoryName: ''
  })

  const loadProductInfo = async () => {
    if (props.formData.productId) {
      try {
        const res = await fetchGetProductById(props.formData.productId)
        if (res) {
          productInfo.value = {
            productName: res.productName,
            productCode: res.productCode,
            categoryName: res.categoryPath
          }
        }
      } catch (error) {
        console.error('加载商品信息失败:', error)
      }
    }
  }

  const timelineList = computed(() => {
    const list = []

    if (props.formData.originInfo.originName) {
      list.push({
        title: '产地',
        desc: props.formData.originInfo.originAddress,
        time: props.formData.plantInfo.sowDate,
        active: true,
        type: 'origin'
      })
    }

    if (props.formData.plantInfo.sowDate) {
      list.push({
        title: '播种',
        desc: props.formData.plantInfo.plantMethod,
        time: props.formData.plantInfo.sowDate,
        active: true,
        type: 'plant'
      })
    }

    if (props.formData.plantInfo.harvestDate) {
      list.push({
        title: '收获',
        desc: '机械化收割，自然晾晒',
        time: props.formData.plantInfo.harvestDate,
        active: true,
        type: 'harvest'
      })
    }

    return list
  })

  const handleSubmit = () => {
    if (!props.formData.productId) {
      ElMessage.warning('请先选择商品')
      return
    }
    if (!agreed.value) {
      ElMessage.warning('请先确认信息真实有效')
      return
    }
    emit('submit')
  }

  watch(
    () => props.formData.productId,
    (newId) => {
      if (newId) {
        loadProductInfo()
      }
    },
    { immediate: true }
  )

  defineExpose({
    handleSubmit
  })
</script>

<style scoped lang="scss">
  .submit-confirm {
    .form-section {
      margin-bottom: 20px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;

      .title {
        font-size: 16px;
        font-weight: 600;
      }
    }

    .alert-box {
      margin-bottom: 20px;

      p {
        margin: 0;
        line-height: 1.6;
      }
    }

    .agreement-checkbox {
      margin-top: 16px;
    }

    :deep(.el-descriptions__label) {
      width: 120px;
    }
  }
</style>
