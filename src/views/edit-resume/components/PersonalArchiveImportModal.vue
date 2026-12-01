<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/stores/auth'
import {
  getPersonalArchiveErrorMessage,
  getPersonalArchive,
  type PersonalArchive,
} from '@/service/personalArchive'

type ArchiveSection = keyof Omit<PersonalArchive, 'updatedAt'>
type ImportPayload = Partial<Pick<PersonalArchive, ArchiveSection>>

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  apply: [ImportPayload]
}>()
const authStore = useAuthStore()
const archive = ref<PersonalArchive | null>(null)
const selectedSections = ref<ArchiveSection[]>([])
const isLoading = ref(false)
const loadError = ref('')
let loadRequestId = 0
const sections: Array<{ key: ArchiveSection; label: string }> = [
  { key: 'basic', label: '基本信息' },
  { key: 'educations', label: '教育经历' },
  { key: 'skills', label: '个人技能' },
]

const availableSections = computed<ArchiveSection[]>(() => {
  if (!archive.value) return []
  const value = archive.value
  return sections
    .filter(({ key }) => {
      if (key === 'basic') {
        return Object.values(value.basic).some(item => item.trim().length > 0)
      }
      if (key === 'skills') return value.skills.trim().length > 0
      return value.educations.length > 0
    })
    .map(({ key }) => key)
})

const loadArchive = async (userId: number) => {
  const requestId = ++loadRequestId
  isLoading.value = true
  loadError.value = ''
  archive.value = null
  selectedSections.value = []

  try {
    const result = await getPersonalArchive(userId)
    if (requestId !== loadRequestId) return
    archive.value = result
    selectedSections.value = [...availableSections.value]
  } catch (error) {
    if (requestId !== loadRequestId) return
    loadError.value = getPersonalArchiveErrorMessage(
      error,
      '个人档案加载失败，请稍后重试',
    )
  } finally {
    if (requestId === loadRequestId) isLoading.value = false
  }
}

watch(
  [open, () => authStore.userInfo?.id],
  ([isOpen, userId]) => {
    if (!isOpen || !userId) {
      loadRequestId += 1
      isLoading.value = false
      archive.value = null
      selectedSections.value = []
      return
    }

    void loadArchive(userId)
  },
  { immediate: true },
)

const handleApply = () => {
  if (!archive.value || selectedSections.value.length === 0) {
    message.info('请先在个人中心完善档案并选择要导入的内容')
    return
  }

  const payload: ImportPayload = {}
  for (const key of selectedSections.value) {
    if (key === 'basic') payload.basic = { ...archive.value.basic }
    else if (key === 'educations') {
      payload.educations = archive.value.educations.map(item => ({ ...item }))
    } else payload.skills = archive.value.skills
  }

  emit('apply', payload)
  open.value = false
}
</script>

<template>
  <a-modal
    v-model:open="open"
    title="从个人档案导入"
    ok-text="导入所选内容"
    cancel-text="取消"
    :ok-button-props="{
      disabled: isLoading || selectedSections.length === 0,
    }"
    @ok="handleApply"
  >
    <a-spin :spinning="isLoading">
      <p class="import-notice">
        选择要复用的内容。导入会替换当前简历中对应模块，未勾选的内容不受影响；证件照会保留。
      </p>
      <a-checkbox-group
        v-model:value="selectedSections"
        class="section-options"
      >
        <a-checkbox
          v-for="section in sections"
          :key="section.key"
          :value="section.key"
          :disabled="!availableSections.includes(section.key)"
        >
          {{ section.label }}
          <span
            v-if="!availableSections.includes(section.key)"
            class="empty-label"
          >
            （档案暂无内容）
          </span>
        </a-checkbox>
      </a-checkbox-group>
      <div v-if="loadError" class="load-error">
        <span>{{ loadError }}</span>
        <a-button
          type="link"
          @click="authStore.userInfo?.id && loadArchive(authStore.userInfo.id)"
        >
          重试
        </a-button>
      </div>
      <a-empty
        v-else-if="!isLoading && availableSections.length === 0"
        description="个人档案还是空的，请先到个人中心添加内容"
        :image="false"
      />
    </a-spin>
  </a-modal>
</template>

<style scoped lang="scss">
.import-notice {
  margin-bottom: var(--space-4);
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  line-height: 1.6;
}

.section-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.empty-label {
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
}

.load-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  margin-top: var(--space-3);
  color: var(--color-error);
  font-size: var(--text-xs);
}
</style>
