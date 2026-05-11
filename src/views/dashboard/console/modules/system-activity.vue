<template>
  <div class="art-card p-5 h-128 overflow-hidden mb-5 max-sm:mb-4">
    <div class="art-card-header">
      <div class="title">
        <h4>系统动态</h4>
        <p>最近活动</p>
      </div>
    </div>
    <div class="h-[calc(100%-50px)] overflow-auto">
      <ElScrollbar>
        <div
          class="flex-cb h-14 border-b border-g-200 last:border-b-0"
          v-for="(item, index) in activityList"
          :key="index"
        >
          <div class="flex-c">
            <span
              class="w-2 h-2 rounded-full mr-3"
              :class="
                item.type === 'farmer'
                  ? 'bg-success'
                  : item.type === 'product'
                    ? 'bg-primary'
                    : 'bg-warning'
              "
            ></span>
            <div>
              <p class="text-sm">{{ item.description }}</p>
              <p class="text-xs text-g-500">{{ item.time }}</p>
            </div>
          </div>
        </div>
      </ElScrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { fetchSystemActivity } from '@/api/dashboard'

  const activityList = ref<Api.Dashboard.SystemActivityItem[]>([])

  const fetchData = async () => {
    try {
      const data = await fetchSystemActivity({ size: 10 })
      if (data && Array.isArray(data)) {
        activityList.value = data
      }
    } catch (error) {
      console.error('获取系统动态失败:', error)
      activityList.value = [
        { id: 1, type: 'farmer', description: '张农户 申请入驻', time: '10分钟前' },
        { id: 2, type: 'product', description: '有机西红柿 商品上架', time: '25分钟前' },
        { id: 3, type: 'order', description: '新订单 EF20241201001 创建', time: '1小时前' },
        { id: 4, type: 'farmer', description: '李农业 申请入驻', time: '2小时前' },
        { id: 5, type: 'product', description: '农家土鸡蛋 商品上架', time: '3小时前' },
        { id: 6, type: 'order', description: '新订单 EF20241201002 创建', time: '4小时前' }
      ]
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
