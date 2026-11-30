<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import Sortable, { type SortableEvent } from 'sortablejs'
import type {
  ApplicationStatus,
  JobApplication,
  StatusMeta,
} from '@/types/job-track'
import ApplicationCard from './ApplicationCard.vue'

defineProps<{
  meta: StatusMeta
  list: JobApplication[]
}>()

const emit = defineEmits<{
  'card-click': [application: JobApplication]
  'card-edit': [application: JobApplication]
  'card-delete': [application: JobApplication]
  drop: [id: string, status: ApplicationStatus]
}>()

const listRef = ref<HTMLElement | null>(null)
let sortable: Sortable | null = null

/** 看板列注册为同一 sortable group，支持跨列拖拽改状态 */
onMounted(() => {
  if (!listRef.value) return
  sortable = Sortable.create(listRef.value, {
    group: 'job-track-kanban',
    draggable: '.column-card',
    sort: false, // 列内不排序，仅支持跨列移动
    animation: 150,
    ghostClass: 'kanban-ghost',
    onEnd: (evt: SortableEvent) => {
      const id = evt.item.dataset.id
      const toStatus = (evt.to as HTMLElement).dataset.status
      const fromStatus = (evt.from as HTMLElement).dataset.status
      // 同列拖拽不触发状态变更，避免无意义请求
      if (!id || !toStatus || fromStatus === toStatus) return
      emit('drop', id, toStatus as ApplicationStatus)
    },
  })
})

onUnmounted(() => {
  sortable?.destroy()
  sortable = null
})
</script>

<template>
  <section class="kanban-column">
    <header class="column-head">
      <span class="column-dot" :style="{ background: meta.color }" />
      <span class="column-title">{{ meta.label }}</span>
      <span class="column-count">{{ list.length }}</span>
    </header>

    <div ref="listRef" class="column-list" :data-status="meta.key">
      <ApplicationCard
        v-for="app in list"
        :key="app.id"
        :data-id="app.id"
        :application="app"
        :stale="app.stale ?? false"
        class="column-card"
        @click="emit('card-click', app)"
        @edit="emit('card-edit', app)"
        @delete="emit('card-delete', app)"
      />
      <div v-if="!list.length" class="column-empty">拖拽卡片到此处</div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.kanban-column {
  flex: 0 0 280px;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-muted);
  border-radius: var(--radius-lg);
  min-height: 200px;
}

.column-head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-3) var(--space-2);
}

.column-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.column-title {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.column-count {
  margin-left: auto;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  background: var(--color-surface);
  border-radius: 10px;
}

.column-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: 0 var(--space-2) var(--space-2);
  min-height: 60px;
}

.column-empty {
  padding: var(--space-4) 0;
  text-align: center;
  font-size: 12px;
  color: var(--color-text-tertiary);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
}

:deep(.kanban-ghost) {
  opacity: 0.4;
  background: var(--color-primary-bg) !important;
  border-color: var(--color-primary) !important;
}
</style>
