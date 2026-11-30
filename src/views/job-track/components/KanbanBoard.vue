<script setup lang="ts">
import { computed } from 'vue'
import type { ApplicationStatus, JobApplication } from '@/types/job-track'
import { useJobTrackStore } from '@/stores/job-track'
import KanbanColumn from './KanbanColumn.vue'

const store = useJobTrackStore()

/** 按状态分组的看板数据（含空列占位） */
const groups = computed(() => store.groupedByStatus)

const emit = defineEmits<{
  'open-detail': [application: JobApplication]
  'open-edit': [application: JobApplication]
  'request-delete': [application: JobApplication]
}>()

/** 拖拽跨列：接口成功后由 store 刷新；失败则重新拉取回滚视图，避免卡片停在错误列 */
async function handleDrop(id: string, status: ApplicationStatus) {
  try {
    await store.changeStatus(id, status)
  } catch {
    // 接口层已统一提示错误，这里拉回真实数据把卡片复位
    try {
      await store.refresh()
    } catch {
      // 回滚请求也失败时忽略，避免二次报错
    }
  }
}
</script>

<template>
  <div class="kanban-board">
    <KanbanColumn
      v-for="g in groups"
      :key="g.meta.key"
      :meta="g.meta"
      :list="g.list"
      @card-click="emit('open-detail', $event)"
      @card-edit="emit('open-edit', $event)"
      @card-delete="emit('request-delete', $event)"
      @drop="handleDrop"
    />
  </div>
</template>

<style scoped lang="scss">
.kanban-board {
  display: flex;
  gap: var(--space-4);
  overflow-x: auto;
  padding-bottom: var(--space-4);
  align-items: flex-start;
}
</style>
