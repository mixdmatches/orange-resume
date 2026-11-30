import { del, get, post, put } from '@/utils/request'
import dayjs from 'dayjs'
import type {
  ApplicationFormData,
  ApplicationStatus,
  JobApplication,
  JobTrackStats,
  StatusHistoryItem,
} from '@/types/job-track'
import { STATUS_LIST } from '@/constants/job-track'

// ==================== 后端 VO 类型 ====================

/** 投递记录 VO（列表 / 看板 / 单条返回） */
export interface JobApplicationVO {
  id: number
  resumeId?: string
  resumeTitle?: string
  company: string
  jobTitle: string
  jobDescription?: string
  status: string
  statusLabel?: string
  appliedAt?: string
  statusChangedAt?: string
  daysSinceApplied?: number
  daysInStatus?: number
  stale?: boolean
  reminder?: string
  note?: string
  createdAt?: string
  updatedAt?: string
}

/** 状态变更事件 VO（详情时间线） */
export interface JobApplicationEventVO {
  id: number
  fromStatus?: string
  fromLabel?: string
  toStatus: string
  toLabel?: string
  note?: string
  occurredAt: string
}

/** 详情 VO：记录 + 完整时间线 */
export interface JobApplicationDetailVO {
  application: JobApplicationVO
  timeline: JobApplicationEventVO[]
}

/** 看板单列 VO */
export interface JobApplicationBoardColumnVO {
  status: string
  label: string
  stageOrder: number
  items: JobApplicationVO[]
}

/** 看板 VO：按状态分列 + 概览计数 */
export interface JobApplicationBoardVO {
  columns: JobApplicationBoardColumnVO[]
  total: number
  activeCount: number
  staleCount: number
}

/** 统计 VO（interviewRate / offerRate 为 0~100 百分比） */
export interface JobApplicationStatsVO {
  total: number
  activeCount: number
  interviewCount: number
  offerCount: number
  rejectedCount: number
  noResponseCount: number
  interviewRate: number
  offerRate: number
  avgResponseDays: number
  statusCounts: { status: string; label: string; count: number }[]
  stageDurations: {
    status: string
    label: string
    sampleCount: number
    avgDays: number
    maxDays: number
  }[]
}

// ==================== 后端 DTO 类型 ====================

export interface CreateJobApplicationDTO {
  resumeId?: string
  company: string
  jobTitle: string
  jobDescription?: string
  appliedAt?: number
  status?: string
  note?: string
}

export interface UpdateJobApplicationDTO {
  resumeId?: string
  company?: string
  jobTitle?: string
  jobDescription?: string
  appliedAt?: number
  note?: string
}

// ==================== 映射（VO ↔ 前端模型） ====================

/** 解析后端 ISO 日期字符串为毫秒时间戳，空值回退当前时间 */
function parseTime(value?: string): number {
  return value ? dayjs(value).valueOf() : Date.now()
}

/** 后端 VO → 前端投递记录（列表/看板场景，仅含当前状态一条历史） */
export function mapVOToApplication(vo: JobApplicationVO): JobApplication {
  return {
    id: String(vo.id),
    resumeId: vo.resumeId ?? '',
    resumeTitle: vo.resumeTitle ?? '',
    company: vo.company ?? '',
    position: vo.jobTitle ?? '',
    jdText: vo.jobDescription ?? '',
    status: vo.status as ApplicationStatus,
    applyDate: parseTime(vo.appliedAt),
    statusHistory: [
      {
        status: vo.status as ApplicationStatus,
        changedAt: parseTime(vo.statusChangedAt),
      },
    ],
    stale: vo.stale ?? false,
    note: vo.note ?? '',
    createdAt: parseTime(vo.createdAt),
    updatedAt: parseTime(vo.updatedAt),
  }
}

/** 后端时间线事件 → 前端状态历史 */
export function mapEventToHistory(
  events: JobApplicationEventVO[],
): StatusHistoryItem[] {
  return events.map(e => ({
    status: e.toStatus as ApplicationStatus,
    changedAt: parseTime(e.occurredAt),
    note: e.note,
  }))
}

/** 后端统计 VO → 前端统计（转化率从 0~100 归一到 0~1） */
export function mapStatsVO(
  vo: JobApplicationStatsVO,
  staleCount: number,
): JobTrackStats {
  const stageAvgDays = STATUS_LIST.reduce(
    (acc, s) => {
      acc[s.key] =
        vo.stageDurations?.find(d => d.status === s.key)?.avgDays ?? 0
      return acc
    },
    {} as JobTrackStats['stageAvgDays'],
  )
  return {
    total: vo.total ?? 0,
    active: vo.activeCount ?? 0,
    interviewRate: (vo.interviewRate ?? 0) / 100,
    offerRate: (vo.offerRate ?? 0) / 100,
    avgResponseDays: vo.avgResponseDays ?? 0,
    staleCount,
    stageAvgDays,
  }
}

/** 前端表单 → 创建 DTO */
export function toCreateDTO(
  data: ApplicationFormData,
): CreateJobApplicationDTO {
  return {
    resumeId: data.resumeId || undefined,
    company: data.company,
    jobTitle: data.position,
    jobDescription: data.jdText,
    appliedAt: data.applyDate,
    status: data.status,
    note: data.note,
  }
}

/** 前端表单 → 更新 DTO（状态走单独接口，这里不含） */
export function toUpdateDTO(
  data: ApplicationFormData,
): UpdateJobApplicationDTO {
  return {
    // 空串表示解绑关联（后端语义），避免残留已删除简历的失效引用
    resumeId: data.resumeId ?? '',
    company: data.company,
    jobTitle: data.position,
    jobDescription: data.jdText,
    appliedAt: data.applyDate,
    note: data.note,
  }
}

// ==================== 接口 ====================

const BASE = '/job-applications'

/** 看板视图（按状态分列，含超时标记） */
export function getBoardApi(staleDays: number): Promise<JobApplicationBoardVO> {
  return get(`${BASE}/board`, { staleDays })
}

/** 统计面板（转化率、响应时间、阶段停留时长） */
export function getStatsApi(staleDays: number): Promise<JobApplicationStatsVO> {
  return get(`${BASE}/stats`, { staleDays })
}

/** 投递详情（含完整时间线） */
export function getDetailApi(
  id: string,
  staleDays: number,
): Promise<JobApplicationDetailVO> {
  return get(`${BASE}/${id}`, { staleDays })
}

/** 新增投递记录 */
export function createApplicationApi(
  dto: CreateJobApplicationDTO,
): Promise<JobApplicationVO> {
  return post(BASE, dto)
}

/** 更新投递信息（不改状态） */
export function updateApplicationApi(
  id: string,
  dto: UpdateJobApplicationDTO,
): Promise<JobApplicationVO> {
  return put(`${BASE}/${id}`, dto)
}

/** 删除投递记录 */
export function deleteApplicationApi(
  id: string,
): Promise<Record<string, boolean>> {
  return del(`${BASE}/${id}`)
}

/** 变更投递状态（看板拖拽 / 详情推进） */
export function changeStatusApi(
  id: string,
  status: string,
  note?: string,
): Promise<JobApplicationVO> {
  return put(`${BASE}/${id}/status`, { status, note })
}
