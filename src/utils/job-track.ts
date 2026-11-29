import dayjs from 'dayjs'
import type { ApplicationStatus, StatusMeta } from '@/types/job-track'
import { STATUS_LIST, STATUS_MAP } from '@/constants/job-track'

/** 未知状态的兜底元信息，防止脏数据导致渲染崩溃 */
const FALLBACK_META: StatusMeta = {
  key: 'no_response',
  label: '未知',
  color: 'default',
  order: 99,
  terminal: false,
}

/** 安全获取状态元信息，未知状态返回兜底值而非 undefined */
export function getStatusMeta(status: string): StatusMeta {
  return STATUS_MAP[status as ApplicationStatus] ?? FALLBACK_META
}

/** 推进到流程的下一状态，已是终态或末尾则返回 null */
export function getNextStatus(
  status: ApplicationStatus,
): ApplicationStatus | null {
  const idx = STATUS_LIST.findIndex(s => s.key === status)
  if (idx === -1 || idx >= STATUS_LIST.length - 1) return null
  return STATUS_LIST[idx + 1].key
}

/** 格式化时间戳为 YYYY-MM-DD */
export function formatDate(ts: number): string {
  return dayjs(ts).format('YYYY-MM-DD')
}
