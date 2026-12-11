/** AI 对话错误兜底信息：面向用户的文案 + 仅用于排查的原始报文 */
export interface ChatErrorInfo {
  /** 一句话说明出了什么问题 */
  title: string
  /** 引导用户下一步怎么做 */
  description: string
  /** 后端原始错误报文，仅折叠详情/复制时使用 */
  detail?: string
}

/** 错误特征 → 兜底文案（按顺序匹配，均不命中走默认文案） */
const ERROR_RULES: Array<{ test: RegExp; title: string; description: string }> =
  [
    {
      test: /401|403|unauthorized|forbidden|鉴权|登录|token/i,
      title: '登录状态已失效',
      description: '请重新登录后再试，当前对话内容会保留。',
    },
    {
      test: /429|rate[ _]?limit|quota|额[度定]|balance|insufficient|欠费/i,
      title: 'AI 服务繁忙',
      description: '当前请求较多或额度不足，请稍等片刻后重试。',
    },
    {
      test: /timeout|超时|network|failed to fetch|网络|econn/i,
      title: '连接不太稳定',
      description: '与服务器的连接中断了，检查一下网络后再重试。',
    },
    {
      test: /content[ _]?filter|content[ _]?policy|sensitive|审核|敏感|违规/i,
      title: '这条内容没能生成',
      description: '可能是描述触发了内容安全策略，换个说法再试试。',
    },
    {
      test: /model|provider|api[ _]?key|配置|not supported/i,
      title: 'AI 服务暂时不可用',
      description: '当前模型或服务商配置异常，可以稍后重试或更换模型。',
    },
  ]

/** 默认兜底文案 */
const DEFAULT_ERROR: ChatErrorInfo = {
  title: '回复生成失败',
  description: 'AI 服务暂时没有响应，请重试；如果一直失败，可以稍后再来。',
}

/**
 * 递归取出错误报文里的可读文案（后端可能返回嵌套 JSON 字符串）
 * @param raw 原始错误文本
 */
function extractReadableText(raw: string): string {
  let text = raw
  for (let i = 0; i < 3; i++) {
    try {
      const parsed = JSON.parse(text)
      const next =
        parsed?.error?.message ??
        parsed?.message ??
        parsed?.error ??
        parsed?.msg
      if (typeof next !== 'string') break
      text = next
    } catch {
      break
    }
  }
  return text
}

/**
 * 归一化后端错误：归类成用户能看懂的兜底文案
 * @param error 捕获到的任意错误
 */
export function normalizeChatError(error: unknown): ChatErrorInfo {
  const detail = (
    error instanceof Error ? error.message : String(error ?? '')
  ).trim()
  if (!detail) return { ...DEFAULT_ERROR }

  const readable = extractReadableText(detail)
  const rule = ERROR_RULES.find(
    r => r.test.test(detail) || r.test.test(readable),
  )

  return {
    title: rule?.title ?? DEFAULT_ERROR.title,
    description: rule?.description ?? DEFAULT_ERROR.description,
    detail,
  }
}
