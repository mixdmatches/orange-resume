<script setup lang="ts">
import type { Resume } from '@/types/resume'
import TemplateThumb from '@/components/TemplateThumb.vue'

defineProps({
  resume: {
    type: Object as () => Resume | null,
    required: true,
  },
})
</script>

<template>
  <a-card class="resume-preview-card" bordered>
    <div class="preview-header">
      <div>
        <h3>简历预览</h3>
        <p>快速查看当前选中简历的核心信息，方便你基于内容提问 AI。</p>
      </div>
      <a-tag>当前简历</a-tag>
    </div>

    <div v-if="!resume" class="empty-state">
      <a-empty description="请先选择一份简历" />
    </div>

    <div class="preview-content">
      <!-- 用 TemplateThumb 统一缩略图渲染：自带 padding 页面边距 + 居中缩放 -->
      <TemplateThumb
        v-if="resume?.templateId"
        :template-id="resume.templateId"
        :resume="resume"
        :scale="0.54"
      />
    </div>
  </a-card>
</template>

<style scoped lang="scss">
.resume-preview-card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  min-width: 0;
  min-height: 320px;
  border: 1px solid var(--color-border);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  align-items: flex-start;
  margin-bottom: var(--space-4);
}

.preview-header h3 {
  margin: 0;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.preview-header p {
  margin: var(--space-2) 0 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.preview-content {
  // 灰底衬托白纸，避免卡片白底与模板白纸融为一体
  padding: var(--space-4);
  background: var(--color-bg-muted);
  border-radius: var(--radius-lg);
  display: flex;
  justify-content: center;

  // A4 白纸加投影，呈现层次感
  :deep(.thumb-viewport) {
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-md);
  }
}
</style>
