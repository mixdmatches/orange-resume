<script setup lang="ts">
import { computed, h } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  ArrowRightOutlined,
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
} from '@ant-design/icons-vue'
import type { ApplicationStatus, JobApplication } from '@/types/job-track'
import { STATUS_LIST } from '@/constants/job-track'
import { formatDate, getNextStatus, getStatusMeta } from '@/utils/job-track'
import { getResumeByIdApi } from '@/api/resume'

const props = defineProps<{
  open: boolean
  application: JobApplication | null
  /** 状态变更请求中：禁用操作，防止重复点击 */
  changing?: boolean
}>()

const emit = defineEmits<{
  'update:open': [open: boolean]
  edit: [application: JobApplication]
  delete: [application: JobApplication]
  'change-status': [id: string, status: ApplicationStatus]
}>()

const router = useRouter()

/** 时间线倒序展示（最新状态在最上） */
const timeline = computed(() =>
  [...(props.application?.statusHistory ?? [])].reverse(),
)

/** 按流程顺序的下一个状态，用于"推进"按钮 */
const nextStatus = computed(() =>
  props.application ? getNextStatus(props.application.status) : null,
)

/** 状态切换下拉选项：全部状态可选，当前状态置灰；保留在列表中以便选中值匹配到中文标签 */
const statusOptions = computed(() =>
  STATUS_LIST.map(s => ({
    label: s.label,
    value: s.key,
    disabled: s.key === props.application?.status,
  })),
)

/** 跳转到关联简历的编辑页：先静默校验简历是否还在，已删除则提示且不跳转 */
async function jumpToResume() {
  const id = props.application?.resumeId
  if (!id) return
  try {
    // silent：存在性校验失败由这里给明确提示，避免重复弹通用错误
    await getResumeByIdApi(id, { silent: true })
  } catch {
    message.warning('关联的简历已被删除，可在「编辑」中重新关联')
    return
  }
  router.push(`/edit-resume/${id}`)
  emit('update:open', false)
}

/** 推进到下一状态 */
function handleAdvance() {
  if (!props.application || !nextStatus.value || props.changing) return
  emit('change-status', props.application.id, nextStatus.value)
}

/** 下拉任意切换状态 */
function handleStatusChange(status: ApplicationStatus) {
  if (!props.application || props.changing) return
  emit('change-status', props.application.id, status)
}
</script>

<template>
  <a-drawer
    :open="open"
    width="520"
    :title="null"
    :body-style="{ paddingBottom: '80px' }"
    @update:open="emit('update:open', $event)"
  >
    <template v-if="application">
      <!-- 头部：公司 + 岗位 + 状态 -->
      <div class="detail-head">
        <h2 class="detail-company">{{ application.company }}</h2>
        <p class="detail-position">{{ application.position }}</p>
        <a-tag :color="getStatusMeta(application.status).color">
          {{ getStatusMeta(application.status).label }}
        </a-tag>
      </div>

      <!-- 元信息 -->
      <div class="detail-section">
        <div class="detail-row">
          <span class="detail-label">投递日期</span>
          <span>{{ formatDate(application.applyDate) }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">关联简历</span>
          <a
            v-if="application.resumeId"
            class="resume-link"
            @click="jumpToResume"
          >
            <file-text-outlined /> {{ application.resumeTitle || '查看简历' }}
          </a>
          <span v-else class="detail-muted">未关联</span>
        </div>
      </div>

      <!-- JD -->
      <div v-if="application.jdText" class="detail-section">
        <h4 class="section-title">岗位 JD</h4>
        <p class="detail-jd">{{ application.jdText }}</p>
      </div>

      <!-- 备注 -->
      <div v-if="application.note" class="detail-section">
        <h4 class="section-title">备注</h4>
        <p class="detail-note">{{ application.note }}</p>
      </div>

      <!-- 状态时间线 -->
      <div class="detail-section">
        <h4 class="section-title">状态时间线</h4>
        <a-timeline>
          <a-timeline-item
            v-for="(item, idx) in timeline"
            :key="item.changedAt + '-' + idx"
            :color="getStatusMeta(item.status).color"
          >
            <div class="timeline-item">
              <span class="timeline-status">
                {{ getStatusMeta(item.status).label }}
              </span>
              <span class="timeline-time">{{
                formatDate(item.changedAt)
              }}</span>
            </div>
            <p v-if="item.note" class="timeline-note">{{ item.note }}</p>
          </a-timeline-item>
        </a-timeline>
      </div>
    </template>

    <template v-else>
      <a-empty description="暂无数据" />
    </template>

    <!-- 底部操作区：推进状态 / 切换状态 / 编辑 / 删除 -->
    <template #footer>
      <div v-if="application" class="detail-footer">
        <a-button
          v-if="nextStatus"
          type="primary"
          :icon="h(ArrowRightOutlined)"
          :loading="changing"
          :disabled="changing"
          @click="handleAdvance"
        >
          推进到{{ getStatusMeta(nextStatus).label }}
        </a-button>
        <a-select
          :value="application.status"
          style="width: 140px"
          :options="statusOptions"
          placeholder="切换状态"
          :disabled="changing"
          @change="handleStatusChange"
        />
        <div class="footer-spacer" />
        <a-button
          :icon="h(EditOutlined)"
          :disabled="changing"
          @click="emit('edit', application)"
        >
          编辑
        </a-button>
        <a-button
          danger
          :icon="h(DeleteOutlined)"
          :disabled="changing"
          @click="emit('delete', application)"
        >
          删除
        </a-button>
      </div>
    </template>
  </a-drawer>
</template>

<style scoped lang="scss">
.detail-head {
  margin-bottom: var(--space-4);
}

.detail-company {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0 0 4px;
}

.detail-position {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  margin: 0 0 var(--space-2);
}

.detail-section {
  margin-bottom: var(--space-5);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);

  &:last-of-type {
    border-bottom: none;
  }
}

.section-title {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin: 0 0 var(--space-2);
}

.detail-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-2);
}

.detail-label {
  color: var(--color-text-tertiary);
  width: 70px;
  flex-shrink: 0;
}

.detail-muted {
  color: var(--color-text-tertiary);
}

.resume-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-primary);
  cursor: pointer;

  &:hover {
    color: var(--color-primary-hover);
  }
}

.detail-jd,
.detail-note {
  font-size: var(--text-xs);
  line-height: var(--leading-relaxed);
  color: var(--color-text-secondary);
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0;
  background: var(--color-bg-muted);
  padding: var(--space-3);
  border-radius: var(--radius-md);
}

.timeline-item {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
}

.timeline-status {
  font-weight: var(--font-medium);
  color: var(--color-text);
}

.timeline-time {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.timeline-note {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin: 2px 0 0;
}

.detail-footer {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.footer-spacer {
  flex: 1;
}
</style>
