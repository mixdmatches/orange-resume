<script setup lang="ts">
import LineMdPlusCircle from '~icons/line-md/plus-circle'
import {
  CloseOutlined,
  HistoryOutlined,
  MinusOutlined,
  RobotOutlined,
} from '@ant-design/icons-vue'

defineProps<{
  /** 保留占位：后续如需按状态切换图标可扩展 */
  minimized?: boolean
}>()

const emit = defineEmits<{
  /** 标题栏按下（开始拖拽） */
  (e: 'header-mousedown', ev: MouseEvent): void
  (e: 'new-chat'): void
  (e: 'open-history'): void
  (e: 'toggle-minimize'): void
  (e: 'close'): void
}>()

/** 标题栏按下：透传给父组件启动拖拽 */
const onMouseDown = (e: MouseEvent) => {
  emit('header-mousedown', e)
}
</script>

<template>
  <div class="panel-header" @mousedown="onMouseDown">
    <div class="panel-title">
      <RobotOutlined style="margin-right: 0.4rem" />
      智能助手
    </div>
    <div class="header-actions">
      <button
        type="button"
        class="header-action"
        title="新建对话"
        @click="$emit('new-chat')"
      >
        <LineMdPlusCircle />
      </button>
      <button
        type="button"
        class="header-action"
        title="历史会话"
        @click="$emit('open-history')"
      >
        <HistoryOutlined />
      </button>

      <button
        type="button"
        class="header-action minimize-btn"
        title="最小化"
        @click="$emit('toggle-minimize')"
      >
        <MinusOutlined />
      </button>
      <button
        type="button"
        class="header-action close-btn"
        title="关闭"
        @click="$emit('close')"
      >
        <CloseOutlined />
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 0.8rem 0 1.2rem;
  background: var(--color-surface);
  color: var(--color-text);
  cursor: move;

  .panel-title {
    font-size: var(--text-base);
    font-weight: 600;
    display: flex;
    align-items: center;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 0.2rem;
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
}
</style>
