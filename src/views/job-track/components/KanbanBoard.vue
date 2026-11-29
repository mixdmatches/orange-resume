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

/** 拖拽跨列：直接更新状态，由 store 触发重渲染 */
function handleDrop(id: string, status: ApplicationStatus) {
  store.changeStatus(id, status)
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
