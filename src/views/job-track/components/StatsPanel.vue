<script setup lang="ts">
import { computed } from 'vue'
import {
  ClockCircleOutlined,
  GiftOutlined,
  RiseOutlined,
  SendOutlined,
  ThunderboltOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue'
import { useJobTrackStore } from '@/stores/job-track'
import { STATUS_LIST } from '@/constants/job-track'

const store = useJobTrackStore()
const stats = computed(() => store.stats)

/** 阶段停留的最大值，用于条形宽度归一化 */
const maxStageDays = computed(() =>
  Math.max(1, ...STATUS_LIST.map(s => stats.value.stageAvgDays[s.key])),
)

/** 有停留数据的阶段列表 */
const activeStages = computed(() =>
  STATUS_LIST.filter(s => stats.value.stageAvgDays[s.key] > 0),
)

/** 数字卡片配置 */
const cards = computed(() => [
  {
    label: '总投递',
    value: String(stats.value.total),
    icon: SendOutlined,
  },
  {
    label: '在跑机会',
    value: String(stats.value.active),
    icon: ThunderboltOutlined,
  },
  {
    label: '面试转化率',
    value: `${Math.round(stats.value.interviewRate * 100)}%`,
    icon: RiseOutlined,
  },
  {
    label: 'Offer 率',
    value: `${Math.round(stats.value.offerRate * 100)}%`,
    icon: GiftOutlined,
  },
  {
    label: '平均响应',
    value: `${stats.value.avgResponseDays.toFixed(1)} 天`,
    icon: ClockCircleOutlined,
  },
  {
    label: '超时需跟进',
    value: String(stats.value.staleCount),
    icon: WarningOutlined,
    danger: stats.value.staleCount > 0,
  },
])
</script>

<template>
  <section class="stats-panel">
    <!-- 数字卡片网格 -->
    <div class="stat-grid">
      <div
        v-for="card in cards"
        :key="card.label"
        class="stat-card"
        :class="{ 'is-danger': card.danger }"
      >
        <div class="stat-icon">
          <component :is="card.icon" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ card.value }}</div>
          <div class="stat-label">{{ card.label }}</div>
        </div>
      </div>
    </div>

    <!-- 各阶段平均停留时长 -->
    <div v-if="activeStages.length" class="stage-bars">
      <h4 class="stage-title">各阶段平均停留时长</h4>
      <div class="stage-list">
        <div v-for="s in activeStages" :key="s.key" class="stage-row">
          <span class="stage-name">{{ s.label }}</span>
          <div class="stage-bar-wrap">
            <div
              class="stage-bar"
              :style="{
                width: `${(stats.stageAvgDays[s.key] / maxStageDays) * 100}%`,
              }"
            />
          </div>
          <span class="stage-days">
            {{ stats.stageAvgDays[s.key].toFixed(1) }} 天
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.stats-panel {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-5);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--space-3);

  @media (max-width: 1200px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (max-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--color-bg-muted);
  border-radius: var(--radius-md);
  transition: background var(--duration-fast) var(--ease-out);

  &:hover {
    background: var(--color-surface-hover);
  }
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  font-size: 18px;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  flex-shrink: 0;
  color: var(--color-text-tertiary);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
}

.stat-label {
  font-size: 12px;
  color: var(--color-text-tertiary);
  margin-top: 2px;
}

// 仅「超时需跟进」保留 danger 语义，其余数字统一墨色
.stat-card.is-danger {
  .stat-icon {
    color: var(--color-danger);
    background: var(--color-danger-bg);
  }

  .stat-value {
    color: var(--color-danger);
  }
}

.stage-bars {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.stage-title {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin: 0 0 var(--space-3);
}

.stage-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-2) var(--space-4);

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.stage-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 12px;
}

.stage-name {
  width: 56px;
  flex-shrink: 0;
  color: var(--color-text-secondary);
}

.stage-bar-wrap {
  flex: 1;
  height: 6px;
  background: var(--color-bg-muted);
  border-radius: 3px;
  overflow: hidden;
}

.stage-bar {
  height: 100%;
  background: var(--color-primary);
  border-radius: 3px;
  transition: width var(--duration-base) var(--ease-out);
}

.stage-days {
  width: 48px;
  flex-shrink: 0;
  text-align: right;
  color: var(--color-text-tertiary);
  font-variant-numeric: tabular-nums;
}
</style>
