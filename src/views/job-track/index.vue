<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { h } from 'vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { ApplicationFormData, JobApplication } from '@/types/job-track'
import { useJobTrackStore } from '@/stores/job-track'
import StatsPanel from './components/StatsPanel.vue'
import KanbanBoard from './components/KanbanBoard.vue'
import ApplicationFormModal from './components/ApplicationFormModal.vue'
import ApplicationDetailDrawer from './components/ApplicationDetailDrawer.vue'

const store = useJobTrackStore()

// ========== 弹窗 / 抽屉状态 ==========
const formOpen = ref(false)
const editingApp = ref<JobApplication | null>(null)
const detailOpen = ref(false)
const detailApp = ref<JobApplication | null>(null)
const deleteOpen = ref(false)
const deleteTarget = ref<JobApplication | null>(null)
// ========== 请求中状态：禁用按钮，防止弱网下重复提交 ==========
const submitting = ref(false) // 表单提交中
const deleting = ref(false) // 删除中
const changingStatus = ref(false) // 状态切换中

/** 进入页面时加载看板与统计 */
onMounted(() => {
  store.refresh()
})

/** 打开新建表单 */
function openCreate() {
  editingApp.value = null
  formOpen.value = true
}

/** 打开编辑表单（来自看板卡片或详情抽屉） */
function openEdit(app: JobApplication) {
  editingApp.value = app
  detailOpen.value = false
  formOpen.value = true
}

/** 打开详情抽屉：先用看板数据展示，再异步拉取完整时间线 */
async function openDetail(app: JobApplication) {
  detailApp.value = app
  detailOpen.value = true
  try {
    detailApp.value = await store.fetchDetail(app.id)
  } catch {
    // 拉取失败保留看板数据（时间线仅当前状态）
  }
}

/** 提交表单：新增或更新，成功后关闭弹窗（失败保留表单便于修改） */
async function handleSubmit(data: ApplicationFormData, id?: string) {
  if (submitting.value) return
  submitting.value = true
  try {
    if (id) {
      await store.updateApplication(id, data)
      message.success('已更新投递记录')
    } else {
      await store.addApplication(data)
      message.success('已添加投递记录')
    }
    formOpen.value = false
  } catch {
    // 请求层已统一提示错误，表单保持打开
  } finally {
    submitting.value = false
  }
}

/** 变更状态（来自详情抽屉的推进/切换），成功后刷新详情时间线 */
async function handleChangeStatus(
  id: string,
  status: ApplicationFormData['status'],
) {
  if (changingStatus.value) return
  changingStatus.value = true
  try {
    await store.changeStatus(id, status)
    if (detailApp.value?.id === id) {
      detailApp.value = await store.fetchDetail(id)
    }
  } catch {
    // 请求层已统一提示错误
  } finally {
    changingStatus.value = false
  }
}

/** 请求删除（来自看板卡片或详情抽屉） */
function requestDelete(app: JobApplication) {
  deleteTarget.value = app
  deleteOpen.value = true
}

/** 确认删除：同步关闭可能打开的详情抽屉 */
async function confirmDelete() {
  if (!deleteTarget.value || deleting.value) return
  deleting.value = true
  const id = deleteTarget.value.id
  try {
    await store.deleteApplication(id)
    deleteOpen.value = false
    if (detailApp.value?.id === id) {
      detailOpen.value = false
      detailApp.value = null
    }
    deleteTarget.value = null
    message.success('已删除投递记录')
  } catch {
    // 请求层已统一提示错误
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="page page-job-track">
    <!-- ============ 页面头部 ============ -->
    <header class="page-header">
      <div>
        <h1 class="page-title">求职看板</h1>
        <p class="page-subtitle">
          共 {{ store.stats.total }} 条投递 · {{ store.stats.active }} 个在跑 ·
          <span :class="{ 'text-danger': store.stats.staleCount }">
            {{ store.stats.staleCount }} 条需跟进
          </span>
        </p>
      </div>
      <div class="page-actions">
        <div class="threshold-setting">
          <span class="threshold-label">超时提醒</span>
          <a-input-number
            :value="store.staleThresholdDays"
            :min="1"
            :max="60"
            size="small"
            style="width: 72px"
            @change="v => store.setStaleThreshold(v ?? 14)"
          />
          <span class="threshold-label">天未更新</span>
        </div>
        <a-button type="primary" :icon="h(PlusOutlined)" @click="openCreate">
          新建投递
        </a-button>
      </div>
    </header>

    <!-- ============ 统计面板 ============ -->
    <StatsPanel />

    <!-- ============ 看板 ============ -->
    <a-spin :spinning="store.loading">
      <KanbanBoard
        @open-detail="openDetail"
        @open-edit="openEdit"
        @request-delete="requestDelete"
      />
    </a-spin>

    <!-- ============ 新建 / 编辑表单弹窗 ============ -->
    <ApplicationFormModal
      v-model:open="formOpen"
      :initial-data="editingApp"
      :submitting="submitting"
      @submit="handleSubmit"
    />

    <!-- ============ 详情抽屉 ============ -->
    <ApplicationDetailDrawer
      v-model:open="detailOpen"
      :application="detailApp"
      :changing="changingStatus"
      @edit="openEdit"
      @delete="requestDelete"
      @change-status="handleChangeStatus"
    />

    <!-- ============ 删除确认弹窗 ============ -->
    <a-modal
      v-model:open="deleteOpen"
      title="删除投递记录"
      centered
      :confirm-loading="deleting"
      @ok="confirmDelete"
    >
      <p>
        确定删除「{{ deleteTarget?.company }} -
        {{ deleteTarget?.position }}」吗？删除后不可恢复。
      </p>
    </a-modal>
  </div>
</template>

<style scoped lang="scss">
.threshold-setting {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 var(--space-2);
  height: 32px;
  background: var(--color-bg-muted);
  border-radius: var(--radius-md);
  font-size: 12px;
  color: var(--color-text-secondary);
}

.threshold-label {
  white-space: nowrap;
}

.text-danger {
  color: var(--color-danger);
  font-weight: var(--font-medium);
}
</style>
