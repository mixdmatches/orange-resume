<script setup lang="ts">
import { WarningOutlined } from '@ant-design/icons-vue'
import type { ChatErrorInfo } from '@/utils/ai-chat-error'

defineProps<{
  /** 归一化后的错误信息 */
  error: ChatErrorInfo
}>()
</script>

<template>
  <div class="error-notice">
    <WarningOutlined class="notice-icon" />
    <div class="notice-text">
      <p class="notice-title">{{ error.title }}</p>
      <p class="notice-desc">{{ error.description }}</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.error-notice {
  display: flex;
  gap: 0.5rem;
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-danger);
  border-radius: 0.6rem;
  background: var(--color-danger-bg);
  font-size: var(--text-xs);
  line-height: 1.6;
}

.notice-icon {
  flex-shrink: 0;
  margin-top: 0.15rem;
  color: var(--color-danger);
}

.notice-text {
  min-width: 0;
}

.notice-title {
  margin: 0;
  font-weight: 600;
  color: var(--color-text);
}

.notice-desc {
  margin: 0.1rem 0 0;
  color: var(--color-text-secondary);
}
</style>
