<template>
  <div class="plant-form">
    <ElCard shadow="never" class="form-section">
      <template #header>
        <div class="card-header">
          <span class="title">种植信息</span>
          <span class="required">*</span>
        </div>
      </template>
      <ElForm ref="formRef" :model="formData.plant" :rules="rules" label-width="120px">
        <ElFormItem label="种植方式" prop="plantMethod">
          <ElRadioGroup v-model="formData.plant.plantMethod">
            <ElRadioButton label="有机种植" />
            <ElRadioButton label="绿色种植" />
            <ElRadioButton label="常规种植" />
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="播种日期" prop="sowDate">
          <ElDatePicker
            v-model="formData.plant.sowDate"
            type="date"
            placeholder="请选择播种日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="收获日期" prop="harvestDate">
          <ElDatePicker
            v-model="formData.plant.harvestDate"
            type="date"
            placeholder="请选择收获日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="肥料使用情况">
          <ElInput
            v-model="formData.plant.fertilizer"
            type="textarea"
            :rows="3"
            placeholder="请描述使用的肥料种类、用量及使用时间"
          />
        </ElFormItem>
        <ElFormItem label="农药使用情况">
          <ElInput
            v-model="formData.plant.pesticide"
            type="textarea"
            :rows="3"
            placeholder="请描述使用的农药种类、用量及使用时间"
          />
        </ElFormItem>
      </ElForm>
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
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import type { FormInstance, FormRules } from 'element-plus'
  import type { TraceAddParams } from '@/types/api/trace'

  interface Props {
    formData: TraceAddParams
  }

  const props = defineProps<Props>()

  const formRef = ref<FormInstance>()

  const validateHarvestDate = (rule: any, value: any, callback: any) => {
    if (!value) {
      callback(new Error('请选择收获日期'))
    } else if (props.formData.plant.sowDate && value < props.formData.plant.sowDate) {
      callback(new Error('收获日期不能早于播种日期'))
    } else {
      callback()
    }
  }

  const rules: FormRules = {
    plantMethod: [{ required: true, message: '请选择种植方式', trigger: 'change' }],
    sowDate: [{ required: true, message: '请选择播种日期', trigger: 'change' }],
    harvestDate: [{ required: true, validator: validateHarvestDate, trigger: 'change' }]
  }

  watch(
    () => props.formData.plant.sowDate,
    () => {
      if (props.formData.plant.harvestDate) {
        formRef.value?.validateField('harvestDate')
      }
    }
  )

  const timelineList = computed(() => {
    const list = []

    if (props.formData.origin.originName) {
      list.push({
        title: '产地',
        desc: props.formData.origin.originAddress,
        time: props.formData.plant.sowDate,
        active: true,
        type: 'origin'
      })
    }

    if (props.formData.plant.sowDate) {
      list.push({
        title: '播种',
        desc: props.formData.plant.plantMethod,
        time: props.formData.plant.sowDate,
        active: true,
        type: 'plant'
      })
    }

    if (props.formData.plant.harvestDate) {
      list.push({
        title: '收获',
        desc: '机械化收割，自然晾晒',
        time: props.formData.plant.harvestDate,
        active: true,
        type: 'harvest'
      })
    }

    return list
  })

  const validate = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) {
      ElMessage.warning('请完善种植信息')
      return false
    }
    return true
  }

  defineExpose({
    validate
  })
</script>

<style scoped lang="scss">
  .plant-form {
    .form-section {
      margin-bottom: 20px;
      border-radius: calc(var(--custom-radius) / 2 + 2px) !important;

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

      .required {
        color: var(--el-color-danger);
      }
    }
  }
</style>
