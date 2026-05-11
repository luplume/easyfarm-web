<template>
  <div class="art-card p-5 h-128 overflow-hidden mb-5 max-sm:mb-4">
    <div class="art-card-header">
      <div class="title">
        <h4>待审核农户</h4>
        <p
          >待审核<span class="text-danger">{{ pendingCount }}</span
          >人</p
        >
      </div>
    </div>
    <div class="h-[calc(100%-50px)] overflow-auto">
      <ElScrollbar>
        <div
          class="flex-cb h-17.5 border-b border-g-200 last:border-b-0"
          v-for="(item, index) in farmerList"
          :key="index"
        >
          <div class="flex-c">
            <img
              class="size-9 rounded-full mr-3"
              :src="item.avatar || defaultAvatar"
              alt="avatar"
            />
            <div>
              <p class="text-sm font-medium">{{ item.name }}</p>
              <p class="text-xs text-g-500">{{ item.phone }}</p>
            </div>
          </div>
          <div class="flex gap-2">
            <ElButton size="small" type="success" @click="handleApprove(item.id)">通过</ElButton>
            <ElButton size="small" type="danger" @click="handleReject(item.id)">拒绝</ElButton>
          </div>
        </div>
      </ElScrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { ElButton } from 'element-plus'
  import { fetchPendingFarmers, approveFarmer, rejectFarmer } from '@/api/dashboard'
  import avatar1 from '@/assets/images/avatar/avatar1.webp'

  const farmerList = ref<Api.Dashboard.PendingFarmer[]>([])
  const defaultAvatar = avatar1

  const pendingCount = computed(() => farmerList.value.length)

  const fetchData = async () => {
    try {
      const data = await fetchPendingFarmers({ size: 10 })
      if (data && Array.isArray(data)) {
        farmerList.value = data
      }
    } catch (error) {
      console.error('获取待审核农户失败:', error)
      farmerList.value = [
        {
          id: 1,
          name: '张农户',
          phone: '138****8888',
          avatar: avatar1,
          applyTime: '2024-12-01 10:30'
        },
        { id: 2, name: '李农业', phone: '139****9999', avatar: '', applyTime: '2024-12-01 09:15' },
        { id: 3, name: '王果园', phone: '137****7777', avatar: '', applyTime: '2024-11-30 16:45' },
        { id: 4, name: '陈养殖', phone: '136****6666', avatar: '', applyTime: '2024-11-30 14:20' },
        { id: 5, name: '赵种植', phone: '135****5555', avatar: '', applyTime: '2024-11-29 11:00' }
      ]
    }
  }

  const handleApprove = async (id: number) => {
    try {
      await approveFarmer(id)
      farmerList.value = farmerList.value.filter((item) => item.id !== id)
    } catch (error) {
      console.error('审核通过失败:', error)
    }
  }

  const handleReject = async (id: number) => {
    try {
      await rejectFarmer(id)
      farmerList.value = farmerList.value.filter((item) => item.id !== id)
    } catch (error) {
      console.error('拒绝审核失败:', error)
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
