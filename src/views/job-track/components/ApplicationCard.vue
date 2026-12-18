<script setup lang="ts">
import {
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
} from '@ant-design/icons-vue'
import type { JobApplication } from '@/types/job-track'
import { formatDate, getStatusMeta } from '@/utils/job-track'

defineProps<{
  application: JobApplication
  /** 是否超时未更新（标灰提醒） */
  stale: boolean
}>()

const emit = defineEmits<{
  click: []
  edit: [application: JobApplication]
  delete: [application: JobApplication]
}>()
</script>

<template>
  <article class="app-card" :class="{ stale }" @click="emit('click')">
    <header class="app-card__head">
      <h4 class="app-card__company">{{ application.company }}</h4>
      <a-tag
        :color="getStatusMeta(application.status).color"
        class="app-card__tag"
      >
        {{ getStatusMeta(application.status).label }}
      </a-tag>
    </header>

    <p class="app-card__position">{{ application.position }}</p>

    <div class="app-card__meta">
      <span class="meta-item" :title="application.resumeTitle || '未关联简历'">
        <file-text-outlined />
        {{ application.resumeTitle || '未关联简历' }}
      </span>
    </div>

    <footer class="app-card__foot">
      <span class="app-card__date"
        >投递于 {{ formatDate(application.applyDate) }}</span
      >
      <span v-if="stale" class="app-card__stale">建议跟进</span>
    </footer>

    <div class="app-card__actions">
      <button
        class="icon-btn"
        title="编辑"
        @click.stop="emit('edit', application)"
      >
        <edit-outlined />
      </button>
      <button
        class="icon-btn danger"
        title="删除"
        @click.stop="emit('delete', application)"
      >
        <delete-outlined />
      </button>
    </div>
  </article>
</template>

<style scoped lang="scss">
.app-card {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  cursor: pointer;
  transition:
    border-color var(--duration-base) var(--ease-out),
    background var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);

  &:hover {
    border-color: var(--color-primary-border);
    box-shadow: var(--shadow-sm);
    transform: translateY(-2px);

    .app-card__actions {
      opacity: 1;
    }
  }

  // 超时记录：淡琥珀底提示需跟进，右侧「建议跟进」文字保留强调
  &.stale {
    background: var(--color-warning-bg);

    &:hover {
      background: var(--color-surface);
    }
  }
}

.app-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}

.app-card__company {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-card__tag {
  flex-shrink: 0;
  margin: 0;
  transition: opacity var(--duration-fast) var(--ease-out);
}

// hover 时隐藏状态标签，把右上角位置让给操作按钮，避免重叠
.app-card:hover .app-card__tag {
  opacity: 0;
}

.app-card__position {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  margin: 4px 0 var(--space-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-card__meta {
  font-size: 12px;
  color: var(--color-text-tertiary);
  margin-bottom: var(--space-2);
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.app-card__stale {
  color: var(--color-warning);
  font-weight: var(--font-medium);
}

.app-card__actions {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  display: flex;
  gap: 4px;
  padding: 2px;
  background: var(--color-surface);
  border-radius: var(--radius-sm);
  opacity: 0;
  transition: opacity var(--duration-base) var(--ease-out);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  cursor: pointer;
  font-size: 13px;
  transition: all var(--duration-fast) var(--ease-out);

  &:hover {
    color: var(--color-text);
    border-color: var(--color-border-strong);
  }

  &.danger:hover {
    color: var(--color-danger);
    border-color: var(--color-danger);
    background: var(--color-danger-bg);
  }
}
</style>
