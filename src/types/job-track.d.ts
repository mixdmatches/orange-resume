/**
 * 求职流程看板 - 类型定义
 */

/** 投递状态枚举（与后端 JobApplicationStatus 一致，按求职流程顺序） */
export type ApplicationStatus =
  | 'applied' // 已投
  | 'written_test' // 笔试
  | 'first_interview' // 一面
  | 'second_interview' // 二面
  | 'third_interview' // 三面
  | 'hr_interview' // HR 面
  | 'offer' // Offer
  | 'rejected' // 已拒
  | 'no_response' // 无回应

/** 看板列的元信息：标签、颜色、排序、是否终态 */
export interface StatusMeta {
  key: ApplicationStatus
  label: string
  color: string
  order: number
  terminal: boolean
}

/** 单次状态变更记录（用于时间线与阶段停留统计） */
export interface StatusHistoryItem {
  status: ApplicationStatus
  changedAt: number // 变更时间戳（毫秒）
  note?: string // 可选备注
}

/** 新建/编辑投递的表单入参 */
export interface ApplicationFormData {
  resumeId: string // 关联的简历版本 id
  resumeTitle: string // 冗余存简历标题，避免渲染时反复查询
  company: string // 公司名
  position: string // 目标岗位（对应后端 jobTitle）
  jdText: string // JD 文本（对应后端 jobDescription）
  status: ApplicationStatus
  applyDate: number // 投递日期时间戳（毫秒，对应后端 appliedAt）
  note?: string // 备注
}

/** 一条完整的投递记录 */
export interface JobApplication extends ApplicationFormData {
  id: string
  statusHistory: StatusHistoryItem[]
  /** 是否超时未更新（由后端计算返回） */
  stale?: boolean
  createdAt: number
  updatedAt: number
}

/** 统计面板的计算结果（转化率统一为 0~1） */
export interface JobTrackStats {
  total: number // 总投递数
  active: number // 在跑机会数（非终态）
  interviewRate: number // 面试转化率，0~1
  offerRate: number // Offer 率，0~1
  avgResponseDays: number // 平均响应天数
  staleCount: number // 超时需跟进数
  stageAvgDays: Record<ApplicationStatus, number> // 各阶段平均停留天数
}
