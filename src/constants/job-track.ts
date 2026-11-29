import type { ApplicationStatus, StatusMeta } from '@/types/job-track'

/**
 * 看板列配置：状态码与后端一致，按求职流程顺序排列，空列也会展示
 * color 使用 Ant Design Tag 预设色名
 */
export const STATUS_LIST: StatusMeta[] = [
  { key: 'applied', label: '已投', color: 'blue', order: 0, terminal: false },
  {
    key: 'written_test',
    label: '笔试',
    color: 'cyan',
    order: 1,
    terminal: false,
  },
  {
    key: 'first_interview',
    label: '一面',
    color: 'geekblue',
    order: 2,
    terminal: false,
  },
  {
    key: 'second_interview',
    label: '二面',
    color: 'geekblue',
    order: 3,
    terminal: false,
  },
  {
    key: 'third_interview',
    label: '三面',
    color: 'geekblue',
    order: 4,
    terminal: false,
  },
  {
    key: 'hr_interview',
    label: 'HR 面',
    color: 'purple',
    order: 5,
    terminal: false,
  },
  { key: 'offer', label: 'Offer', color: 'green', order: 6, terminal: true },
  { key: 'rejected', label: '已拒', color: 'red', order: 7, terminal: true },
  {
    key: 'no_response',
    label: '无回应',
    color: 'default',
    order: 8,
    terminal: true,
  },
]

/** 状态 → 元信息 的快速查表 */
export const STATUS_MAP: Record<ApplicationStatus, StatusMeta> =
  STATUS_LIST.reduce(
    (acc, item) => {
      acc[item.key] = item
      return acc
    },
    {} as Record<ApplicationStatus, StatusMeta>,
  )

/** 默认超时阈值（天）：与后端默认保持一致 */
export const DEFAULT_STALE_THRESHOLD_DAYS = 14
