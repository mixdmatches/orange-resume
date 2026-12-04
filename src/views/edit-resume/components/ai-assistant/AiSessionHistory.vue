<script setup lang="ts">
import { computed } from 'vue'
import LineMdChatRoundDots from '~icons/line-md/chat-round-dots'
import {
  ArrowLeftOutlined,
  CloseOutlined,
  DeleteOutlined,
  HistoryOutlined,
} from '@ant-design/icons-vue'
import type { AiSession } from '@/types/ai-sesstion'

const props = defineProps<{
  /** 历史会话列表 */
  sessions: AiSession[]
  /** 当前选中的会话 ID */
  sessionId: string | null
}>()

const emit = defineEmits<{
  /** 标题栏按下（开始拖拽） */
  (e: 'header-mousedown', ev: MouseEvent): void
  (e: 'select', id: string): void
  (e: 'delete', id: string): void
  /** 返回对话 */
  (e: 'back'): void
  /** 关闭助手面板 */
  (e: 'close'): void
}>()

/** 分组顺序（按时间从近到远） */
const GROUP_ORDER = ['今天', '一天以前', '一周以前', '更早'] as const

/**
 * 按自然日计算会话所属分组
 * @param date 会话更新时间（缺失时归入“更早”）
 */
const getGroupLabel = (date?: string): string => {
  if (!date) return '更早'

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)

  const days = Math.floor((today.getTime() - target.getTime()) / 86400000)
  if (days <= 0) return '今天'
  if (days < 7) return '一天以前'
  if (days < 30) return '一周以前'
  return '更早'
}

/** 按时间分组后的会话列表 */
const groups = computed(() => {
  const map = new Map<string, AiSession[]>()
  for (const session of props.sessions) {
    const label = getGroupLabel(session.updatedAt || session.createdAt)
    const list = map.get(label)
    if (list) list.push(session)
    else map.set(label, [session])
  }
  return GROUP_ORDER.filter(label => map.has(label)).map(label => ({
    label,
    items: map.get(label) as AiSession[],
  }))
})
</script>

<template>
  <div class="session-history">
    <!-- 标题栏（可拖拽） -->
    <div class="history-header" @mousedown="emit('header-mousedown', $event)">
      <div class="header-left">
        <button
          type="button"
          class="header-action"
          title="返回对话"
          @click="emit('back')"
        >
          <ArrowLeftOutlined />
        </button>
        <span class="history-icon"><HistoryOutlined /></span>
        <span class="history-title">历史会话</span>
      </div>
      <button
        type="button"
        class="header-action"
        title="关闭"
        @click="emit('close')"
      >
        <CloseOutlined />
      </button>
    </div>

    <!-- 会话列表 -->
    <div class="history-body">
      <div v-if="sessions.length === 0" class="history-empty">
        <HistoryOutlined class="empty-icon" />
        <p class="empty-text">暂无历史会话</p>
      </div>

      <section v-for="group in groups" :key="group.label" class="session-group">
        <p class="group-label">{{ group.label }}</p>
        <div
          v-for="session in group.items"
          :key="session.id"
          class="session-row"
          :class="{ active: session.id === sessionId }"
          role="button"
          tabindex="0"
          @click="emit('select', session.id)"
          @keydown.enter="emit('select', session.id)"
        >
          <LineMdChatRoundDots class="row-icon" />
          <span class="row-title">{{ session.title || '新对话' }}</span>
          <button
            type="button"
            class="row-delete"
            title="删除会话"
            @click.stop="emit('delete', session.id)"
          >
            <DeleteOutlined />
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
.session-history {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  background: var(--color-surface);
  user-select: text;
}

/* 标题栏：与助手标题栏同高，保证拖拽体验一致 */
.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  height: 52px;
  padding: 0 0.8rem 0 0.6rem;
  cursor: move;

  .header-left {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    min-width: 0;
  }

  .header-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    border-radius: 0.4rem;
    background: transparent;
    color: var(--color-text);
    font-size: 0.95rem;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
      background: var(--color-bg-muted);
    }
  }

  .history-icon {
    display: flex;
    font-size: 1rem;
    color: var(--color-text-secondary);
  }

  .history-title {
    font-size: var(--text-base);
    font-weight: 600;
    color: var(--color-text);
  }
}

/* 列表区域 */
.history-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.2rem 0.7rem 1rem;
}

.session-group {
  & + & {
    margin-top: 0.9rem;
  }
}

.group-label {
  margin: 0 0 0.4rem 0.2rem;
  font-size: var(--text-xs);
  color: var(--color-text-tertiary);
}

/* 会话行：默认带浅底，hover 浮起并显示删除按钮 */
.session-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: 100%;
  padding: 0.55rem 0.6rem;
  margin-bottom: 0.25rem;
  border: 1px solid transparent;
  border-radius: 0.4rem;
  background: var(--color-bg-muted);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    border-color: var(--color-border);
    background: var(--color-surface-hover);
    color: var(--color-text);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  &.active {
    border-color: var(--color-primary-border);
    background: var(--color-primary-bg);
    color: var(--color-primary);
  }

  .row-icon {
    flex-shrink: 0;
    font-size: 1rem;
    opacity: 0.75;
  }

  .row-title {
    flex: 1;
    min-width: 0;
    font-size: var(--text-sm);
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .row-delete {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    border-radius: 0.35rem;
    background: transparent;
    color: var(--color-danger);
    font-size: 0.85rem;
    cursor: pointer;
    opacity: 0;
    transition:
      opacity 0.15s ease,
      background-color 0.15s ease;

    &:hover {
      background: var(--color-danger-bg);
    }
  }

  &:hover .row-delete,
  &:focus-within .row-delete {
    opacity: 1;
  }
}

/* 空状态 */
.history-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 0.5rem;
  color: var(--color-text-tertiary);

  .empty-icon {
    font-size: 1.8rem;
    opacity: 0.55;
  }

  .empty-text {
    margin: 0;
    font-size: var(--text-sm);
  }
}

/* 滚动条轻量化 */
.history-body::-webkit-scrollbar {
  width: 6px;
}

.history-body::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: var(--color-border-strong);
}

.history-body::-webkit-scrollbar-track {
  background: transparent;
}
</style>
