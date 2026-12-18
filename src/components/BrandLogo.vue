<script setup lang="ts">
/**
 * 品牌标识：几何化橘子图形 + 可选中文字标
 * 图形用内联 SVG，保证任意尺寸下都清晰；字标颜色跟随当前文字色
 */
withDefaults(
  defineProps<{
    /** 图形边长（px），字标按比例缩放 */
    size?: number
    /** 是否显示「橘子简历」字标 */
    wordmark?: boolean
  }>(),
  { size: 24, wordmark: true },
)
</script>

<template>
  <span class="brand-logo" :style="{ '--logo-size': size + 'px' }">
    <svg
      class="brand-mark"
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label="橘子简历"
    >
      <!-- 果实 -->
      <circle cx="11" cy="14.4" r="7.9" fill="#FF5A1F" />
      <!-- 叶片 -->
      <path
        d="M13.2 7.4C13.1 4.6 15.2 2.4 18.4 2.2c.3 3-1.8 5.1-5.2 5.2Z"
        fill="currentColor"
      />
      <!-- 果蒂 -->
      <path
        d="M12.4 7.2c.7.3 1.5-.2 2-1.1"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    </svg>
    <span v-if="wordmark" class="brand-word">橘子简历</span>
  </span>
</template>

<style scoped lang="scss">
.brand-logo {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--logo-size) * 0.34);
  color: var(--color-text);
}

.brand-mark {
  width: var(--logo-size);
  height: var(--logo-size);
  flex-shrink: 0;
}

.brand-word {
  font-family: var(--font-brand);
  font-size: calc(var(--logo-size) * 0.82);
  font-weight: var(--font-semibold);
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
}
</style>
