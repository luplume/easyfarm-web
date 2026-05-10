<template>
  <el-drawer v-model="visible" title="农户认证审核" size="500" @close="handleClose">
    <el-form v-if="farmerData" label-width="auto">
      <el-form-item label="真实姓名">
        <el-input :model-value="farmerData.realName" disabled />
      </el-form-item>
      <el-form-item label="身份证号">
        <el-input :model-value="farmerData.idCard" disabled />
      </el-form-item>
      <el-form-item label="地址">
        <el-input :model-value="fullAddress" disabled />
      </el-form-item>
      <el-form-item label="身份证正面">
        <el-image
          v-if="farmerData.idCardFront"
          :src="farmerData.idCardFront"
          :preview-src-list="[farmerData.idCardFront]"
          fit="contain"
          style="width: 300px; height: 200px"
        />
        <span v-else class="text-gray-400">暂无图片</span>
      </el-form-item>
      <el-form-item label="身份证反面">
        <el-image
          v-if="farmerData.idCardBack"
          :src="farmerData.idCardBack"
          :preview-src-list="[farmerData.idCardBack]"
          fit="contain"
          style="width: 300px; height: 200px"
        />
        <span v-else class="text-gray-400">暂无图片</span>
      </el-form-item>
      <!-- <el-form-item label="认证图片" v-if="farmerData.certificationImage">
        <el-image
          :src="farmerData.certificationImage"
          :preview-src-list="[farmerData.certificationImage]"
          fit="contain"
          style="width: 200px; height: 150px"
        />
      </el-form-item> -->
      <el-form-item label="审核状态">
        <el-radio-group v-model="auditStatus">
          <el-radio :value="2">通过</el-radio>
          <el-radio :value="3">拒绝</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="auditRemark" type="textarea" :rows="3" placeholder="请输入审核备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
  import { fetchFarmerAudit } from '@/api/farmer'
  import { ElMessage } from 'element-plus'

  interface Props {
    modelValue: boolean
    farmerData?: Api.Farmer.FarmerInfo
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const visible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  /** 完整地址 */
  const fullAddress = computed(() => {
    if (!props.farmerData) return ''
    const parts = [
      props.farmerData.province,
      props.farmerData.city,
      props.farmerData.district,
      props.farmerData.detailAddress
    ].filter(Boolean)
    return parts.join('')
  })

  const auditStatus = ref(2)
  const auditRemark = ref('')
  const loading = ref(false)

  /** 抽屉打开时初始化表单 */
  watch(
    () => props.modelValue,
    (val) => {
      if (val) {
        auditStatus.value = 2
        auditRemark.value = props.farmerData?.remark || ''
      }
    }
  )

  /** 关闭抽屉 */
  const handleClose = () => {
    visible.value = false
  }

  /** 提交审核 */
  const handleSubmit = async () => {
    if (!props.farmerData) return

    loading.value = true
    try {
      await fetchFarmerAudit(props.farmerData.id, {
        status: auditStatus.value,
        remark: auditRemark.value
      })
      ElMessage.success('审核成功')
      emit('success')
      handleClose()
    } catch (error) {
      console.error(error)
    } finally {
      loading.value = false
    }
  }
</script>
