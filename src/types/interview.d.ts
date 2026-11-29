/** 面试难度 */
export type InterviewDifficulty = 'easy' | 'medium' | 'hard'

/** 面试题目类型：技术 / 行为 / 项目深挖；null 表示混合出题 */
export type InterviewCategory =
  | 'technical'
  | 'behavioral'
  | 'project_deep_dive'
  | null

/** 分维度评分明细（总结阶段生成） */
export interface InterviewScoreDetail {
  /** 总分（0-100） */
  overallScore: number
  /** 分维度评分 */
  dimensions: Array<{
    /** 维度名称（如"前端框架原理"） */
    name: string
    /** 该维度得分（0-100） */
    score: number
    /** 该维度点评 */
    comment: string
  }>
  /** 整体亮点 */
  strengths: string[]
  /** 主要不足 */
  weaknesses: string[]
  /** 改进建议（3-5 条） */
  suggestions: string[]
  /** 最终面试结论（推荐程度） */
  finalVerdict: string
}

/** 创建面试后返回的会话标识 */
export interface InterviewSessionCreated {
  /** 会话 ID（即 ai_session ID，后续答题/结束/详情均依赖它） */
  id: string
}

/** 面试列表项（后端 list 接口序列化后的结构） */
export interface InterviewSession {
  /** 会话 ID */
  id: string
  /** 会话标题（由岗位或简历标题自动生成） */
  title: string
  /** 面试难度 */
  difficulty: string
  /** 目标岗位 */
  jobTitle: string | null
  /** 面试当前步骤 */
  currentStep: InterviewStep
  /** 当前轮次 */
  currentRound: number
  /** 总轮数 */
  totalRounds: number
  /** 面试总评分（未评分时为 null） */
  totalScore: number | null
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
}

export class CreateInterviewDto {
  resumeText: string
  jobTitle?: string
  difficulty?: InterviewDifficulty
  questionCount?: number
  category?: string
  providerId?: string
  modelId?: string
}

export class InterviewStreamDto {
  content?: string
  finishOnly?: boolean
}

/** 提交答案接口返回结果 */
export interface SubmitAnswerResult {
  /** 当前答题轮次 */
  answerRound: number
  /** 是否为最后一题（答完后无下一题，需调用 finish 生成总结） */
  isLastRound: boolean
}

export interface InterviewListParams {
  /** 页码，默认 1 */
  page?: number
  /** 每页条数，默认 20 */
  pageSize?: number
}

export interface InterviewListResult {
  /** 面试会话列表 */
  items: InterviewSession[]
  /** 总条数 */
  total: number
  page: number
  pageSize: number
}

export interface InterviewDetail {
  id: string
  userId: number
  jobTitle: string | null
  difficulty: string
  category: string | null
  currentStep: InterviewStep
  totalRounds: number
  answeredRounds: number
  totalScore: number | null
  summary: string | null
  /** 分维度评分明细（未评分时为 null） */
  scoreDetail: InterviewScoreDetail | null
  /** 面试耗时（秒） */
  durationSec: number | null
  /** 所有题目（按 roundIndex 升序，动态出题无额外元信息） */
  questions: Array<{
    roundIndex: number
    question: string
  }>
  /** 所有回答（按 roundIndex 升序） */
  answers: Array<{
    roundIndex: number
    content: string
  }>
  /** 所有单题评价（按 roundIndex 升序） */
  evaluations: Array<{
    roundIndex: number
    score: number
    feedback: string
    strengths: string[]
    weaknesses: string[]
    suggestions: string[]
  }>
  createdAt: string
  updatedAt: string
}

/** 面试统一 SSE 事件 */
export type InterviewSseEvent =
  | { event: 'question_start'; round: number; totalRounds: number }
  | { event: 'question'; content: string }
  | { event: 'question_done'; round: number; totalRounds: number }
  | { event: 'summary_start' }
  | { event: 'summary'; content: string }
  | {
      event: 'done'
      totalScore: number
      summary: string
      scoreDetail: InterviewScoreDetail
    }
  | { event: 'error'; message: string }

/** 面试步骤标识 */
export type InterviewStep =
  | 'created'
  | 'asking_question'
  | 'waiting_answer'
  | 'stopped'
  | 'finished'
