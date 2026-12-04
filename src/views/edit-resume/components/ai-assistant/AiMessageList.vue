<script setup lang="ts">
import { nextTick, ref } from 'vue'
import {
  AimOutlined,
  AudioOutlined,
  BarChartOutlined,
  FileSearchOutlined,
  RobotOutlined,
  StopOutlined,
  RightOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue'
import type { ChatMessage, SuggestionItem } from '@/types/ai'
import ToolCallCard from './ToolCallCard.vue'
import SuggestionCard from './SuggestionCard.vue'
import { parseMessageSegments } from '@/utils/parseSuggestion'

/** 快捷指令 key（点击行为待定，仅用于标识卡片） */
type QuickActionKey = 'analysis' | 'jobMatch' | 'grammar' | 'selfIntro'

const props = defineProps<{
  messages: ChatMessage[]
  loading: boolean
  renderMd: (text: string) => string
  getToolDisplayName: (name: string) => string
}>()

const emit = defineEmits<{
  (e: 'applySuggestion', item: SuggestionItem): void
}>()

/** 快捷指令配置：展示在欢迎页，点击行为待定 */
const QUICK_ACTIONS: Array<{
  key: QuickActionKey
  label: string
  desc: string
  icon: typeof RobotOutlined
}> = [
  {
    key: 'analysis',
    label: '简历分析',
    desc: '完成度与 AI 评分',
    icon: BarChartOutlined,
  },
  {
    key: 'jobMatch',
    label: '岗位匹配',
    desc: '对比目标 JD',
    icon: AimOutlined,
  },
  {
    key: 'grammar',
    label: '语法纠错',
    desc: '错别字与语病',
    icon: FileSearchOutlined,
  },
  {
    key: 'selfIntro',
    label: '自我介绍',
    desc: '生成面试介绍',
    icon: AudioOutlined,
  },
]

/** 快捷卡片点击行为待定，暂不执行任何操作 */
const handleQuickClick = () => {
  // TODO: 快捷卡片点击交互待定
}

/** 滚动容器 DOM 引用 */
const listRef = ref<HTMLElement | null>(null)

/** 滚动到底部：nextTick 确保 DOM 更新后再操作 */
const scrollToBottom = () => {
  nextTick(() => {
    if (listRef.value) {
      listRef.value.scrollTop = listRef.value.scrollHeight
    }
  })
}

/** 各消息思考态展开状态（按 v-for 索引跟踪） */
const expandedReasoning = ref<Record<number, boolean>>({})

/** 某条消息的思考是否正在流式输出 */
const isReasoningStreaming = (idx: number) =>
  props.loading && idx === props.messages.length - 1

/** 某条消息思考是否展开：流式中强制展开，否则读用户切换状态 */
const isReasoningExpanded = (idx: number) =>
  isReasoningStreaming(idx) || !!expandedReasoning.value[idx]

/** 切换思考展开/收起 */
const toggleReasoning = (idx: number) => {
  if (isReasoningStreaming(idx)) return
  expandedReasoning.value[idx] = !expandedReasoning.value[idx]
}

/** 暴露给父组件调用，用于主动触发滚动 */
defineExpose({ scrollToBottom })

/** 将消息内容解析为片段（Markdown + Suggestion 卡片） */
const getMessageSegments = (content: string) => parseMessageSegments(content)
</script>

<template>
  <div ref="listRef" class="message-list">
    <!-- 空状态欢迎 -->
    <div v-if="messages.length === 0" class="welcome">
      <RobotOutlined class="welcome-icon" />
      <p class="welcome-title">你好，我是简历助手</p>
      <p class="welcome-desc">
        可以问我简历优化建议、项目怎么写、技能怎么描述等问题
      </p>

      <!-- 快捷指令：在对话中打开对应 AI 工具卡片 -->
      <div class="quick-actions">
        <button
          v-for="action in QUICK_ACTIONS"
          :key="action.key"
          type="button"
          class="quick-action"
          @click="handleQuickClick()"
        >
          <span class="quick-icon"><component :is="action.icon" /></span>
          <span class="quick-text">
            <span class="quick-label">{{ action.label }}</span>
            <span class="quick-desc">{{ action.desc }}</span>
          </span>
        </button>
      </div>
    </div>

    <!-- 消息气泡 -->
    <div
      v-for="(msg, idx) in messages"
      :key="idx"
      class="message-item"
      :class="msg.role"
    >
      <div class="msg-main" :class="msg.role">
        <div class="bubble">
          <!-- AI 回复：工具调用卡片 + 打字动画 + Markdown 内容 -->
          <div
            v-if="msg.role === 'assistant'"
            class="bubble-content markdown-body"
          >
            <!-- 工具调用态 -->
            <div
              v-if="msg.toolCalls && msg.toolCalls.length > 0"
              class="tool-call-list"
            >
              <ToolCallCard
                v-for="(tc, tcIdx) in msg.toolCalls"
                :key="tcIdx"
                :tool-call="tc"
                :display-name="getToolDisplayName(tc.name)"
              />
            </div>

            <!-- 思考态 -->
            <div
              v-if="msg.reasoning"
              class="reasoning-block"
              :class="{ streaming: isReasoningStreaming(idx) }"
            >
              <div class="reasoning-header" @click="toggleReasoning(idx)">
                <RightOutlined
                  class="reasoning-arrow"
                  :class="{ expanded: isReasoningExpanded(idx) }"
                />
                <span class="reasoning-title">{{
                  isReasoningStreaming(idx) ? '思考中…' : '已思考'
                }}</span>
              </div>
              <div
                v-show="isReasoningExpanded(idx)"
                class="reasoning-content"
                v-html="renderMd(msg.reasoning)"
              ></div>
            </div>

            <!-- 打字动画：loading 中且无内容/思考/工具调用时显示 -->
            <div
              v-if="
                loading &&
                idx === messages.length - 1 &&
                !msg.content &&
                !msg.reasoning &&
                (!msg.toolCalls || msg.toolCalls.length === 0)
              "
              class="typing-indicator"
            >
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>

            <!-- 正文：分段渲染 Markdown + Suggestion 卡片 -->
            <template v-if="msg.content">
              <template
                v-for="(segment, sIdx) in getMessageSegments(msg.content)"
                :key="sIdx"
              >
                <div
                  v-if="segment.type === 'markdown'"
                  v-html="renderMd(segment.content)"
                ></div>
                <SuggestionCard
                  v-else-if="segment.type === 'suggestion'"
                  :item="segment.item"
                  @apply="emit('applySuggestion', $event)"
                />
              </template>
            </template>

            <!-- 生成失败提示 -->
            <div
              v-if="msg.errorMessage"
              class="error-tip"
              :title="msg.errorMessage"
            >
              <WarningOutlined />
              <span>{{ msg.errorMessage }}</span>
            </div>
          </div>
          <!-- 用户消息：纯文本 -->
          <template v-else>{{ msg.content }}</template>
        </div>
        <!-- 手动停止生成提示 -->
        <div v-if="msg.role === 'assistant' && msg.stopped" class="stop-tip">
          <stop-outlined />
          <span>已手动停止生成</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  gap: 0.6rem;

  .welcome-icon {
    font-size: var(--text-4xl);
    color: var(--color-primary);
  }

  .welcome-title {
    font-size: var(--text-base);
    font-weight: 600;
    margin: 0;
    color: var(--color-text);
  }

  .welcome-desc {
    font-size: var(--text-sm);
    color: var(--color-text-secondary);
    margin: 0;
    line-height: 1.6;
    max-width: 280px;
  }

  /* 快捷指令网格 */
  .quick-actions {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.6rem;
    width: 100%;
    max-width: 320px;
    margin-top: 0.6rem;
  }

  .quick-action {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 0.7rem;
    border: 1px solid var(--color-border);
    border-radius: 0.6rem;
    background: var(--color-surface);
    cursor: pointer;
    text-align: left;
    transition:
      border-color 0.15s ease,
      background 0.15s ease;

    &:hover {
      border-color: var(--color-primary);
      background: var(--color-primary-bg);
    }

    .quick-icon {
      display: flex;
      flex-shrink: 0;
      font-size: 1rem;
      color: var(--color-primary);
    }

    .quick-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .quick-label {
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--color-text);
    }

    .quick-desc {
      font-size: calc(var(--text-xs) * 0.85);
      color: var(--color-text-tertiary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}

.message-item {
  display: flex;

  &.user {
    justify-content: flex-end;
  }

  &.assistant {
    justify-content: flex-start;
  }

  .bubble {
    max-width: 100%;
    padding: 0.7rem 1rem;
    border-radius: 0.8rem;
    font-size: var(--text-xs);
    line-height: 1.7;
    word-break: break-word;
  }

  &.user .bubble {
    background: var(--color-primary);
    color: var(--color-text);
    border-bottom-right-radius: 0.2rem;
  }

  &.assistant .bubble {
    background: var(--color-bg-muted);
    color: var(--color-text);
    border-bottom-left-radius: 0.2rem;
  }

  /* 气泡 + 提示行纵向容器，宽度上限 85% 放这里确保百分比正确解析 */
  .msg-main {
    display: flex;
    flex-direction: column;
    max-width: 85%;

    &.user {
      align-items: flex-end;
    }

    &.assistant {
      align-items: flex-start;
    }
  }

  .stop-tip {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    margin-top: 0.4rem;
    font-size: var(--text-xs);
    color: var(--color-text);
  }
}

.bubble-content {
  :deep(p) {
    margin: 0 0 0.6rem 0;
    &:last-child {
      margin-bottom: 0;
    }
  }
  :deep(strong) {
    font-weight: 600;
  }
  :deep(ul),
  :deep(ol) {
    margin: 0 0 0.6rem 0;
    padding-left: 1.6rem;
    &:last-child {
      margin-bottom: 0;
    }
  }
  :deep(li) {
    margin-bottom: 0.3rem;
  }
  :deep(code) {
    padding: 0.1rem 0.3rem;
    border-radius: 0.3rem;
    font-size: var(--text-xs);
    background: rgba(0, 0, 0, 0.08);
  }
  :deep(blockquote) {
    margin: 0.4rem 0;
    padding: 0.4rem 0.8rem;
    border-left: 3px solid var(--color-primary);
    background: rgba(22, 119, 255, 0.08);
    border-radius: 0 0.4rem 0.4rem 0;
  }

  /* 生成失败提示：警示色文字 + 图标，鼠标悬浮显示具体错误 */
  .error-tip {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    margin-top: 0.4rem;
    font-size: var(--text-xs);
    color: var(--color-danger);
  }
}

.tool-call-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 0.6rem;
}

/* 思考态块：克制极简，浅色左边线 + 小字 */
.reasoning-block {
  margin-bottom: 0.6rem;
  border-left: 2px solid var(--color-border);
  background: rgba(0, 0, 0, 0.02);
  border-radius: 0 0.4rem 0.4rem 0;
  overflow: hidden;

  .reasoning-header {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.35rem 0.6rem;
    cursor: pointer;
    user-select: none;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    transition: background 0.15s ease;

    &:hover {
      background: rgba(0, 0, 0, 0.03);
    }

    .reasoning-arrow {
      font-size: 10px;
      transition: transform 0.2s ease;
      &.expanded {
        transform: rotate(90deg);
      }
    }

    .reasoning-title {
      font-weight: 500;
    }
  }

  .reasoning-content {
    padding: 0 0.6rem 0.45rem;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.6;

    :deep(p) {
      margin: 0 0 0.4rem 0;
      &:last-child {
        margin-bottom: 0;
      }
    }
    :deep(ul),
    :deep(ol) {
      margin: 0 0 0.4rem 0;
      padding-left: 1.4rem;
      &:last-child {
        margin-bottom: 0;
      }
    }
    :deep(li) {
      margin-bottom: 0.2rem;
    }
    :deep(code) {
      padding: 0.1rem 0.3rem;
      border-radius: 0.3rem;
      font-size: var(--text-xs);
      background: rgba(0, 0, 0, 0.06);
    }
  }

  /* 流式中：标题脉冲提示正在思考 */
  &.streaming .reasoning-title {
    animation: reasoning-pulse 1.5s ease-in-out infinite;
  }
}

@keyframes reasoning-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.typing-indicator {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0;

  .dot {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: #999;
    animation: typing-bounce 1.4s infinite ease-in-out both;

    &:nth-child(2) {
      animation-delay: 0.16s;
    }
    &:nth-child(3) {
      animation-delay: 0.32s;
    }
  }
}

@keyframes typing-bounce {
  0%,
  80%,
  100% {
    transform: scale(0.6);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typing-indicator .dot {
    animation: none;
  }
  .reasoning-arrow {
    transition: none;
  }
  .reasoning-block.streaming .reasoning-title {
    animation: none;
  }
}
</style>
