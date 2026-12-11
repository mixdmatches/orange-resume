import { computed, onUnmounted, reactive, ref } from 'vue'
import MarkdownIt from 'markdown-it'
import {
  agentChatStreamApi,
  createAiSessionApi,
  deleteAiSessionApi,
  listChatSesstionsApi,
  listSessionMessagesApi,
} from '@/api'
import type { ChatMessage, ToolCallInfo } from '@/types/ai'
import type { AiSession } from '@/types/ai-sesstion'
import type { Resume } from '@/types/resume'
import { normalizeChatError } from '@/utils/ai-chat-error'
import type { SseRetryInfo } from '@/utils/ai-sse-util.ts'

/** 工具内部名 → 中文展示名映射 */
const TOOL_NAME_MAP: Record<string, string> = {
  resume_score: '简历质量评分',
  grammar_check: '语法检查',
  job_match: '岗位匹配分析',
}

/**
 * AI 对话核心逻辑：消息列表、会话管理、Agent 流式响应
 * @param resume 当前简历（用于创建会话、查询会话列表）
 * @param scrollToBottom 滚动到底部回调（由主组件注入，操作消息列表 DOM）
 */
export function useAiChat(resume: Resume, scrollToBottom: () => void) {
  const messages = ref<ChatMessage[]>([])
  const userInput = ref('')
  const sessionId = ref<string | null>(null)

  const streamingSessionIds = ref<string[]>([])
  /** 正在流式响应的 assistant 消息引用（按会话缓存，便于切回继续渲染） */
  const streamingMessages = new Map<string, ChatMessage>()
  const chatControllers = new Map<string, AbortController>()

  const sessionList = ref<AiSession[]>([])

  /** 当前重试状态（网络波动时展示重试提示） */
  const retryInfo = ref<SseRetryInfo | null>(null)

  const md = new MarkdownIt({ breaks: true, linkify: true })

  /** 当前视图会话是否正在等待 AI 回复 */
  const loading = computed(
    () =>
      sessionId.value !== null &&
      streamingSessionIds.value.includes(sessionId.value),
  )

  /** 是否有消息 */
  const hasMessages = computed(() => messages.value.length > 0)

  /** 工具内部名转中文展示名 */
  const getToolDisplayName = (name: string): string =>
    TOOL_NAME_MAP[name] || name

  const renderMd = (text: string) => md.render(text)

  /** 拉取历史会话列表（不清空当前对话） */
  const refreshSessionList = async () => {
    const res = await listChatSesstionsApi(resume.id)
    sessionList.value = res || []
  }

  /**
   * 切换到指定会话：拉取历史消息并还原工具调用状态
   * 流式中断的 calling 记录刷新后标记为 error，避免永久转圈
   */
  const handleSession = async (id: string) => {
    sessionId.value = id
    const res = await listSessionMessagesApi(id)
    const list: ChatMessage[] = (res.list || []).reverse().map(m => ({
      ...m,
      // 历史消息里失败的那条也走兜底卡片，不展示后端原始报文
      error:
        m.streamStatus === 'failed'
          ? normalizeChatError(m.errorMessage)
          : undefined,
      toolCalls: m.toolCalls?.map(tc => ({
        ...tc,
        status: tc.status === 'calling' ? ('error' as const) : tc.status,
      })),
    }))

    // 流式中断的会话切回时，用流式引用替换末尾空占位符继续渲染
    const streaming = streamingMessages.get(id)
    if (
      streaming &&
      list.length > 0 &&
      list[list.length - 1].role === 'assistant' &&
      !list[list.length - 1].content
    ) {
      list[list.length - 1] = streaming
    }

    messages.value = list
    userInput.value = ''
    scrollToBottom()
  }

  /** 删除指定会话并刷新列表；若删除的是当前会话则回到空对话 */
  const handleDeleteSession = async (id: string) => {
    if (chatControllers.has(id)) chatControllers.get(id)?.abort()
    await deleteAiSessionApi(id)
    if (sessionId.value === id) {
      sessionId.value = null
      messages.value = []
    }
    await refreshSessionList()
  }

  /** 空对话首发消息时创建会话，之后复用 */
  const ensureSession = async (): Promise<string> => {
    if (sessionId.value) return sessionId.value
    const session = await createAiSessionApi({
      resumeId: resume.id,
      type: 'chat',
    })
    sessionId.value = session.id
    return session.id
  }

  /** 新建对话：清空本地消息并重置会话 */
  const handleNewChat = () => {
    if (loading.value) return
    messages.value = []
    sessionId.value = null
  }

  /**
   * 发起一次对话并把 SSE 事件写入目标气泡
   * 失败时只记录兜底文案，原始报文留在详情里
   * @param content 用户消息内容
   * @param assistantMsg 要填充的 assistant 消息
   */
  const requestChat = async (content: string, assistantMsg: ChatMessage) => {
    let sid: string | null = null
    try {
      sid = await ensureSession()
      streamingSessionIds.value = [...streamingSessionIds.value, sid]
      streamingMessages.set(sid, assistantMsg)
      const controller = new AbortController()
      chatControllers.set(sid, controller)

      // 重试回调：更新重试状态供 UI 展示
      const handleRetry = (info: SseRetryInfo) => {
        retryInfo.value = info
      }

      for await (const event of agentChatStreamApi(
        sid,
        { content },
        controller.signal,
        handleRetry,
      )) {
        if (!assistantMsg.toolCalls) assistantMsg.toolCalls = []

        if (event.type === 'content') {
          if (sessionId.value === sid) {
            assistantMsg.content += event.content
            scrollToBottom()
          }
        } else if (event.type === 'reasoning') {
          if (sessionId.value === sid) {
            assistantMsg.reasoning += event.content
            scrollToBottom()
          }
        } else if (event.type === 'tool_call') {
          const toolCall: ToolCallInfo = {
            name: event.name,
            args: event.args,
            status: 'calling',
          }
          assistantMsg.toolCalls.push(toolCall)
          scrollToBottom()
        } else if (event.type === 'tool_result') {
          const tc = assistantMsg.toolCalls.find(
            t => t.name === event.name && t.status === 'calling',
          )
          if (tc) {
            tc.status = 'done'
            tc.output = event.output
          }
          scrollToBottom()
        } else if (event.type === 'error') {
          const lastCalling = [...assistantMsg.toolCalls]
            .reverse()
            .find(t => t.status === 'calling')
          if (lastCalling) lastCalling.status = 'error'
          throw new Error(event.error)
        }
      }
    } catch (error) {
      // 用户主动停止：不算错误，标记 stopped 让 UI 显示提示
      if ((error as Error).name === 'AbortError') {
        assistantMsg.stopped = true
        return
      }
      if (sessionId.value === sid) {
        assistantMsg.error = normalizeChatError(error)
      }
    } finally {
      if (sid) {
        streamingMessages.delete(sid)
        chatControllers.delete(sid)
      }
      streamingSessionIds.value = streamingSessionIds.value.filter(
        v => v !== sid,
      )
      // 清除重试状态
      retryInfo.value = null
      scrollToBottom()
    }
  }

  /** 发送消息 */
  const handleSend = async () => {
    const input = userInput.value.trim()
    if (!input || loading.value) return

    messages.value.push({ role: 'user', content: input })
    userInput.value = ''
    const assistantMsg = reactive<ChatMessage>({
      role: 'assistant',
      content: '',
    })
    messages.value.push(assistantMsg)
    scrollToBottom()

    await requestChat(input, assistantMsg)
  }

  /** 停止当前视图会话的 AI 生成 */
  const handleStopStream = () => {
    const sid = sessionId.value
    if (sid) chatControllers.get(sid)?.abort()
  }

  onUnmounted(() => {
    chatControllers.forEach(controller => controller.abort())
  })

  return {
    messages,
    userInput,
    sessionId,
    sessionList,
    loading,
    hasMessages,
    retryInfo,
    renderMd,
    getToolDisplayName,
    refreshSessionList,
    handleSession,
    handleDeleteSession,
    handleNewChat,
    handleSend,
    handleStopStream,
  }
}
