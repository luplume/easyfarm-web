<template>
  <div class="trace-add-container">
    <ElCard shadow="never" class="step-card">
      <ElSteps :active="currentStep" align-center>
        <ElStep title="产地信息" description="产地名称、地址、照片" />
        <ElStep title="种植信息" description="种植方式、播种、收获" />
        <ElStep title="提交审核" description="确认信息并提交" />
      </ElSteps>
    </ElCard>

    <div class="form-container">
      <OriginForm v-if="currentStep === 0" ref="originFormRef" :form-data="formData" />
      <PlantForm v-if="currentStep === 1" ref="plantFormRef" :form-data="formData" />
      <SubmitConfirm
        v-if="currentStep === 2"
        ref="submitConfirmRef"
        :form-data="formData"
        @submit="handleSubmit"
      />
    </div>

    <div class="footer-actions">
      <ElButton v-if="currentStep > 0" @click="prevStep">上一步</ElButton>
      <ElButton type="primary" @click="handleNextOrSubmit" :loading="submitting">
        {{ currentStep === 2 ? '提交审核' : '保存并下一步' }}
      </ElButton>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import OriginForm from './modules/origin-form.vue'
  import PlantForm from './modules/plant-form.vue'
  import SubmitConfirm from './modules/submit-confirm.vue'
  import { fetchAddTrace } from '@/api/trace'
  import type { TraceAddParams } from '@/types/api/trace'

  defineOptions({ name: 'TraceAdd' })

  const router = useRouter()
  const route = useRoute()

  const currentStep = ref(0)
  const submitting = ref(false)

  const originFormRef = ref()
  const plantFormRef = ref()
  const submitConfirmRef = ref()

  const formData = reactive<TraceAddParams>({
    productId: Number(route.query.productId) || 0,
    batchNo: '',
    origin: {
      originName: '',
      originAddress: '',
      originImages: [],
      originLocation: ''
    },
    plant: {
      plantMethod: '有机种植',
      sowDate: '',
      harvestDate: '',
      fertilizer: '',
      pesticide: ''
    },
    remark: ''
  })

  const prevStep = () => {
    if (currentStep.value > 0) {
      currentStep.value--
    }
  }

  const handleNextOrSubmit = async () => {
    if (currentStep.value === 0) {
      const valid = await originFormRef.value?.validate()
      if (!valid) return
      currentStep.value++
    } else if (currentStep.value === 1) {
      const valid = await plantFormRef.value?.validate()
      if (!valid) return
      currentStep.value++
    } else if (currentStep.value === 2) {
      submitConfirmRef.value?.handleSubmit()
    }
  }

  const handleSubmit = async () => {
    submitting.value = true
    try {
      const submitData = {
        productId: formData.productId,
        batchNo: formData.batchNo,
        origin: {
          originName: formData.origin.originName,
          originAddress: formData.origin.originAddress,
          originLocation: formData.origin.originLocation,
          originImages:
            formData.origin.originImages && formData.origin.originImages.length > 0
              ? JSON.stringify(formData.origin.originImages)
              : undefined
        },
        plant: {
          plantMethod: formData.plant.plantMethod,
          sowDate: formData.plant.sowDate,
          harvestDate: formData.plant.harvestDate,
          fertilizer: formData.plant.fertilizer,
          pesticide: formData.plant.pesticide
        },
        remark: formData.remark
      }
      await fetchAddTrace(submitData as any)
      ElMessage.success('提交成功')
      ElMessageBox.alert(
        '溯源信息已提交审核，审核通过后消费者可通过溯源码查询该商品的完整溯源信息。',
        '提交成功',
        {
          confirmButtonText: '确定',
          type: 'success',
          callback: () => {
            router.push('/trace/list')
          }
        }
      )
    } catch (error) {
      ElMessage.error('提交失败')
    } finally {
      submitting.value = false
    }
  }
</script>

<style scoped lang="scss">
  .trace-add-container {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
  }

  .step-card {
    margin-bottom: 20px;
  }

  .form-container {
    margin-bottom: 20px;
  }

  .footer-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    padding: 20px 0;
  }
</style>
