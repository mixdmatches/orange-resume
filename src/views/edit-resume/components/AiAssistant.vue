<script setup lang="ts">
import { inject, ref, toRef } from 'vue'
import { message } from 'ant-design-vue'
import ChatInput from '@/components/ChatInput.vue'
import { usePanelDraggable } from '@/hooks/usePanelDraggable'
import { useAiChat } from '@/hooks/useAiChat'
import type { Resume } from '@/types/resume'
import type { SuggestionItem } from '@/types/ai'
import { generateUUID } from '@/utils/uuid'
import AiAssistantHeader from './ai-assistant/AiAssistantHeader.vue'
import AiMessageList from './ai-assistant/AiMessageList.vue'
import AiSessionHistory from './ai-assistant/AiSessionHistory.vue'

const resume: Resume = inject('resume') as Resume

/** 控制面板显示/隐藏 */
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const {
  posX,
  posY,
  width,
  height,
  minimized,
  handleHeaderMouseDown,
  handleResizeMouseDown,
  toggleMinimize,
} = usePanelDraggable(toRef(props, 'open'))

/** 消息列表组件实例引用，用于调用子组件暴露的 scrollToBottom */
const messageListRef = ref<InstanceType<typeof AiMessageList> | null>(null)

/** 是否展示历史会话视图 */
const historyOpen = ref(false)

const scrollToBottom = () => {
  messageListRef.value?.scrollToBottom()
}

/** AI 对话核心逻辑 */
const {
  messages,
  userInput,
  sessionId,
  sessionList,
  loading,
  retryInfo,
  renderMd,
  getToolDisplayName,
  refreshSessionList,
  handleSession,
  handleDeleteSession,
  handleNewChat,
  handleSend,
  handleStopStream,
} = useAiChat(resume, scrollToBottom)

/** 打开历史会话：先进入视图再拉取列表，避免请求失败时卡在对话页 */
const handleOpenHistory = async () => {
  if (minimized.value) toggleMinimize()
  historyOpen.value = true
  try {
    await refreshSessionList()
  } catch {
    // 请求层已统一提示，这里保持空列表即可
  }
}

/** 选择历史会话：加载消息后返回对话视图 */
const handleSelectSession = async (id: string) => {
  await handleSession(id)
  historyOpen.value = false
}

/** 关闭面板 */
const handleClose = () => emit('update:open', false)

const applyNewSuggestion = (item: SuggestionItem): boolean => {
  const { module, field, rewritten } = item
  if (!rewritten.trim()) return false

  const applyToCollection = <T extends object>(
    collection: T[],
    template: T,
  ): boolean => {
    if (!(field in template)) return false

    const defaultValue = Reflect.get(template, field)
    for (const entry of collection) {
      const currentValue = Reflect.get(entry, field)
      if (
        typeof currentValue === 'string' &&
        (!currentValue.trim() || currentValue === defaultValue)
      ) {
        return Reflect.set(entry, field, rewritten)
      }
    }

    const newEntry = { ...template }
    if (!Reflect.set(newEntry, field, rewritten)) return false
    collection.push(newEntry)
    return true
  }

  switch (module) {
    case 'basic': {
      const currentValue = Reflect.get(resume.basic, field)
      return (
        typeof currentValue === 'string' &&
        !currentValue.trim() &&
        Reflect.set(resume.basic, field, rewritten)
      )
    }
    case 'education':
      return applyToCollection(resume.educations, {
        id: generateUUID(),
        school: '学校',
        major: '专业',
        degree: '学历层次',
        dateRange: '时间范围',
        visible: true,
        gpa: '',
        description: '',
      })
    case 'work':
    case 'internship':
      return applyToCollection(resume.internships, {
        id: generateUUID(),
        companyName: '公司名称',
        position: '岗位名称',
        department: '所在部门',
        dateRange: '时间范围',
        visible: true,
        description: '',
      })
    case 'project':
      return applyToCollection(resume.projects, {
        id: generateUUID(),
        name: '项目名称',
        role: '担任角色',
        gitAddress: 'GitHub/GitLab地址',
        dateRange: '时间范围',
        visible: true,
        description: '',
      })
    case 'skill':
    case 'skills':
      if (field !== 'skills') return false
      resume.skills = resume.skills
        ? `${resume.skills}\n${rewritten}`
        : rewritten
      return true
    default:
      return false
  }
}

/**
 * 应用单条 AI 建议到简历
 * 根据 module + field 定位，用 rewritten 替换 original
 */
const handleApplySuggestion = (item: SuggestionItem) => {
  const { module, original, rewritten } = item

  if (!original.trim()) {
    if (applyNewSuggestion(item)) {
      message.success('已新增到简历')
    } else {
      message.warning('无法将新增内容应用到该模块，请手动添加')
    }
    return
  }

  /** 在对象中递归查找并替换第一条匹配的字符串 */
  const traverseAndReplace = (obj: unknown): boolean => {
    if (obj === null || typeof obj !== 'object') return false

    for (const key of Object.keys(obj)) {
      const val = (obj as Record<string, unknown>)[key]

      if (typeof val === 'string') {
        if (val.includes(original)) {
          ;(obj as Record<string, unknown>)[key] = val.replace(
            original,
            rewritten,
          )
          return true
        }
      } else if (Array.isArray(val)) {
        for (const el of val) {
          if (traverseAndReplace(el)) return true
        }
      } else if (typeof val === 'object' && val !== null) {
        if (traverseAndReplace(val)) return true
      }
    }
    return false
  }

  // 优先在对应模块内查找
  const targetModule = (resume as unknown as Record<string, unknown>)[module]
  if (targetModule !== undefined) {
    if (traverseAndReplace(targetModule)) {
      message.success('已应用到简历')
      return
    }
  }

  // 回退：全简历查找
  if (traverseAndReplace(resume)) {
    message.success('已应用到简历')
  } else {
    message.warning('未能在简历中找到对应文本，可能已被修改')
  }
}
</script>

<template>
  <transition name="fade-scale">
    <div
      v-if="props.open"
      class="ai-assistant"
      :class="{ minimized }"
      :style="{
        left: posX + 'px',
        top: posY + 'px',
        width: width + 'px',
        height: minimized ? undefined : height + 'px',
      }"
    >
      <AiAssistantHeader
        v-if="!historyOpen"
        :minimized="minimized"
        @header-mousedown="handleHeaderMouseDown"
        @new-chat="handleNewChat"
        @open-history="handleOpenHistory"
        @toggle-minimize="toggleMinimize"
        @close="handleClose"
      />

      <!-- 历史会话视图 -->
      <AiSessionHistory
        v-else
        :sessions="sessionList"
        :session-id="sessionId"
        @header-mousedown="handleHeaderMouseDown"
        @select="handleSelectSession"
        @delete="handleDeleteSession"
        @back="historyOpen = false"
        @close="handleClose"
      />

      <div v-show="!minimized && !historyOpen" class="panel-body">
        <AiMessageList
          ref="messageListRef"
          :messages="messages"
          :loading="loading"
          :render-md="renderMd"
          :get-tool-display-name="getToolDisplayName"
          @apply-suggestion="handleApplySuggestion"
        />

        <!-- 网络重试提示 -->
        <div v-if="retryInfo" class="retry-tip">
          <span class="retry-icon">🔄</span>
          <span class="retry-text">
            网络波动，正在第 {{ retryInfo.retryCount }} 次重试…
          </span>
        </div>

        <div class="input-area">
          <ChatInput
            v-model:value="userInput"
            :loading="loading"
            :disabled="loading"
            :min-rows="1"
            :max-rows="6"
            placeholder="给智能助手发送消息…"
            hint="内容由 AI 生成，请仔细甄别"
            @send="handleSend"
            @stop="handleStopStream"
          />
        </div>
      </div>

      <!-- 拉伸把手：最小化或历史视图时隐藏 -->
      <div
        v-show="!minimized && !historyOpen"
        class="resize-handle resize-e"
        @mousedown="handleResizeMouseDown($event, 'e')"
      />
      <div
        v-show="!minimized && !historyOpen"
        class="resize-handle resize-s"
        @mousedown="handleResizeMouseDown($event, 's')"
      />
      <div
        v-show="!minimized && !historyOpen"
        class="resize-handle resize-se"
        @mousedown="handleResizeMouseDown($event, 'se')"
      />
    </div>
  </transition>
</template>

<style scoped lang="scss">
.ai-assistant {
  position: fixed;
  border-radius: 0.8rem;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  z-index: 100;
  user-select: none;
  box-shadow: 0 12px 40px var(--shadow-xs);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);

  &.minimized {
    height: auto;
  }
}

.panel-body {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  user-select: text;
}

.input-area {
  flex-shrink: 0;
  padding: 0.6rem 0.8rem 0.4rem;
}

/** 拉伸把手：默认透明，hover 显示淡蓝边线提示 */
.resize-handle {
  position: absolute;
  z-index: 10;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: rgba(22, 119, 255, 0.5);
  }
}

/** 右侧纵向把手 */
.resize-e {
  top: 0;
  right: 0;
  width: 4px;
  height: 100%;
  cursor: ew-resize;
}

/** 底部横向把手 */
.resize-s {
  bottom: 0;
  left: 0;
  width: 100%;
  height: 4px;
  cursor: ns-resize;
}

/** 右下角把手：略大便于抓取 */
.resize-se {
  right: 0;
  bottom: 0;
  width: 12px;
  height: 12px;
  cursor: nwse-resize;
  z-index: 11;
}

/** 网络重试提示条 */
.retry-tip {
  flex-shrink: 0;
  padding: 0.4rem 0.8rem;
  background-color: var(--color-warning-bg, #fffbe6);
  border-top: 1px solid var(--color-warning-border, #ffe58f);
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--color-warning-text, #d48806);
  animation: retry-fade-in 0.2s ease;
}

.retry-icon {
  display: inline-block;
  animation: retry-spin 1s linear infinite;
}

@keyframes retry-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes retry-fade-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.92);
}
</style>
