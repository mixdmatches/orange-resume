import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  ApplicationFormData,
  ApplicationStatus,
  JobApplication,
  JobTrackStats,
  StatusMeta,
} from '@/types/job-track'
import {
  DEFAULT_STALE_THRESHOLD_DAYS,
  STATUS_LIST,
} from '@/constants/job-track'
import {
  changeStatusApi,
  createApplicationApi,
  deleteApplicationApi,
  getBoardApi,
  getDetailApi,
  getStatsApi,
  mapEventToHistory,
  mapStatsVO,
  mapVOToApplication,
  toCreateDTO,
  toUpdateDTO,
  updateApplicationApi,
} from '@/api/job-application'

/** 看板分组：列元信息 + 该列投递记录 */
export interface BoardGroup {
  meta: StatusMeta
  list: JobApplication[]
}

/** 空统计（初始 / 加载前占位） */
function emptyStats(): JobTrackStats {
  return {
    total: 0,
    active: 0,
    interviewRate: 0,
    offerRate: 0,
    avgResponseDays: 0,
    staleCount: 0,
    stageAvgDays: STATUS_LIST.reduce(
      (acc, s) => {
        acc[s.key] = 0
        return acc
      },
      {} as JobTrackStats['stageAvgDays'],
    ),
  }
}

/**
 * 求职流程看板 Store（后端 API 驱动）
 * 数据来源于 /job-applications，写操作成功后统一 refresh 刷新看板与统计
 */
export const useJobTrackStore = defineStore('job-track', () => {
  const loading = ref(false)
  /** 超时提醒阈值（天），作为 staleDays 参数传给后端 */
  const staleThresholdDays = ref(DEFAULT_STALE_THRESHOLD_DAYS)
  /** 看板分组数据 */
  const groupedByStatus = ref<BoardGroup[]>([])
  /** 统计面板数据 */
  const stats = ref<JobTrackStats>(emptyStats())
  /** 所有记录缓存（看板各列扁平化） */
  const applications = ref<JobApplication[]>([])
  /** 请求序号：并发请求时只认最后一次，避免旧响应覆盖新数据 */
  let refreshSeq = 0

  /** 拉取看板 + 统计（并发），并扁平化缓存所有记录 */
  async function refresh() {
    const seq = ++refreshSeq
    loading.value = true
    try {
      const [board, statsVO] = await Promise.all([
        getBoardApi(staleThresholdDays.value),
        getStatsApi(staleThresholdDays.value),
      ])
      // 期间已发起更新的请求，丢弃本次过期结果
      if (seq !== refreshSeq) return
      const groups = STATUS_LIST.map(meta => {
        const col = board.columns?.find(c => c.status === meta.key)
        return { meta, list: (col?.items ?? []).map(mapVOToApplication) }
      })
      groupedByStatus.value = groups
      applications.value = groups.flatMap(g => g.list)
      stats.value = mapStatsVO(statsVO, board.staleCount ?? 0)
    } finally {
      if (seq === refreshSeq) loading.value = false
    }
  }

  /** 新增投递，成功后刷新 */
  async function addApplication(data: ApplicationFormData) {
    await createApplicationApi(toCreateDTO(data))
    await refresh()
  }

  /** 更新投递信息（不改状态），成功后刷新 */
  async function updateApplication(id: string, data: ApplicationFormData) {
    await updateApplicationApi(id, toUpdateDTO(data))
    await refresh()
  }

  /** 删除投递，成功后刷新 */
  async function deleteApplication(id: string) {
    await deleteApplicationApi(id)
    await refresh()
  }

  /** 变更状态（拖拽 / 推进），成功后刷新 */
  async function changeStatus(
    id: string,
    status: ApplicationStatus,
    note?: string,
  ) {
    await changeStatusApi(id, status, note)
    await refresh()
  }

  /** 拉取单条详情（含完整时间线），返回映射后的完整记录 */
  async function fetchDetail(id: string): Promise<JobApplication> {
    const detail = await getDetailApi(id, staleThresholdDays.value)
    const app = mapVOToApplication(detail.application)
    app.statusHistory = mapEventToHistory(detail.timeline ?? [])
    return app
  }

  /** 设置超时阈值并重新拉取（stale 由后端按阈值计算） */
  function setStaleThreshold(days: number) {
    staleThresholdDays.value = Math.max(1, Math.floor(days))
    refresh()
  }

  return {
    loading,
    staleThresholdDays,
    groupedByStatus,
    stats,
    applications,
    refresh,
    addApplication,
    updateApplication,
    deleteApplication,
    changeStatus,
    fetchDetail,
    setStaleThreshold,
  }
})
