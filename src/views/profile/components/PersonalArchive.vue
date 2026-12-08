<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import {
  DeleteOutlined,
  PlusOutlined,
  EditOutlined,
} from '@ant-design/icons-vue'
import { useAuthStore } from '@/stores/auth'
import {
  getPersonalArchiveErrorMessage,
  getPersonalArchive,
  isPersonalArchiveConflict,
  savePersonalArchive,
  type PersonalArchive,
} from '@/service/personalArchive'
import { generateUUID } from '@/utils/uuid'

const authStore = useAuthStore()
const userId = computed(() => authStore.userInfo?.id)
const archive = ref<PersonalArchive>({
  basic: {
    name: '',
    position: '',
    phone: '',
    email: '',
    address: '',
  },
  educations: [],
  skills: '',
  updatedAt: null,
})
const draft = ref<PersonalArchive | null>(null)
const isLoaded = ref(false)
const isSaving = ref(false)
const editOpen = ref(false)
const loadError = ref(false)
let loadRequestId = 0

const lastSavedText = computed(() => {
  const updatedAt = archive.value.updatedAt
  if (!updatedAt) return '尚未保存'
  return `上次保存于 ${new Date(updatedAt).toLocaleString('zh-CN')}`
})

const loadArchive = async (id: number) => {
  const requestId = ++loadRequestId
  isLoaded.value = false
  loadError.value = false

  try {
    const result = await getPersonalArchive(id)
    if (requestId !== loadRequestId || id !== userId.value) return
    archive.value = result
    isLoaded.value = true
  } catch (error) {
    if (requestId !== loadRequestId || id !== userId.value) return
    loadError.value = true
    message.error(
      getPersonalArchiveErrorMessage(error, '个人档案加载失败，请稍后重试'),
    )
  }
}

const retryLoad = () => {
  if (userId.value) void loadArchive(userId.value)
}

watch(
  userId,
  id => {
    editOpen.value = false
    draft.value = null
    if (!id) {
      loadRequestId += 1
      isLoaded.value = false
      return
    }

    void loadArchive(id)
  },
  { immediate: true },
)

const degreeOptions = ['小学', '初中', '高中', '大专', '本科', '硕士', '博士']

const openEditor = () => {
  draft.value = {
    ...archive.value,
    basic: { ...archive.value.basic },
    educations: archive.value.educations.map(item => ({ ...item })),
  }
  editOpen.value = true
}

const closeEditor = () => {
  editOpen.value = false
  draft.value = null
}

const addEducation = () => {
  draft.value?.educations.push({
    id: generateUUID(),
    school: '',
    major: '',
    degree: '',
    dateRange: '',
    visible: true,
    gpa: '',
    description: '',
  })
}

const removeEducation = (id: string) => {
  if (!draft.value) return
  draft.value.educations = draft.value.educations.filter(item => item.id !== id)
}

const saveArchive = async () => {
  const activeUserId = userId.value
  if (!draft.value || !activeUserId) return
  isSaving.value = true
  try {
    const savedArchive = await savePersonalArchive(draft.value)
    if (activeUserId !== userId.value) return
    archive.value = savedArchive
    closeEditor()
    message.success('个人档案已保存')
  } catch (error) {
    if (activeUserId !== userId.value) return
    if (isPersonalArchiveConflict(error)) {
      try {
        archive.value = await getPersonalArchive(activeUserId)
        if (activeUserId !== userId.value) return
        closeEditor()
        message.warning('档案已被其他设备更新，已加载最新内容，请重新编辑')
      } catch (loadError) {
        message.error(
          getPersonalArchiveErrorMessage(
            loadError,
            '档案版本冲突，加载最新内容失败，请刷新页面重试',
          ),
        )
      }
    } else {
      message.error(
        getPersonalArchiveErrorMessage(error, '个人档案保存失败，请稍后重试'),
      )
    }
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div v-if="!isLoaded && loadError" class="archive-loading">
    <a-button @click="retryLoad">重试</a-button>
  </div>
  <div v-else-if="!isLoaded" class="archive-loading">正在加载个人档案…</div>
  <div v-else class="personal-archive">
    <div class="archive-toolbar">
      <span class="save-state">{{ lastSavedText }}</span>
      <a-button type="primary" @click="openEditor">
        <template #icon><EditOutlined /></template>
        编辑档案
      </a-button>
    </div>

    <div class="archive-content-scroll">
      <section class="archive-section">
        <div class="section-heading">
          <div>
            <h3>基本信息</h3>
            <p>在不同简历中复用的个人联系方式与求职意向</p>
          </div>
        </div>
        <div class="basic-grid">
          <div class="basic-item">
            <span>姓名</span
            ><strong>{{ archive.basic.name || '未填写' }}</strong>
          </div>
          <div class="basic-item">
            <span>求职意向</span>
            <strong>{{ archive.basic.position || '未填写' }}</strong>
          </div>
          <div class="basic-item">
            <span>联系电话</span>
            <strong>{{ archive.basic.phone || '未填写' }}</strong>
          </div>
          <div class="basic-item">
            <span>电子邮箱</span>
            <strong>{{ archive.basic.email || '未填写' }}</strong>
          </div>
          <div class="basic-item">
            <span>所在城市</span>
            <strong>{{ archive.basic.address || '未填写' }}</strong>
          </div>
        </div>
      </section>

      <section class="archive-section">
        <div class="section-heading">
          <div>
            <h3>教育经历</h3>
            <p>学历、专业、在校时间和补充说明</p>
          </div>
        </div>
        <div v-if="!archive.educations.length" class="empty-state">
          暂无教育经历
        </div>
        <article
          v-for="(item, index) in archive.educations"
          :key="item.id"
          class="archive-entry"
        >
          <div class="entry-heading">
            <strong>{{ item.school || `教育经历 ${index + 1}` }}</strong>
            <span>{{ item.degree || '学历未填写' }}</span>
          </div>
          <div class="entry-meta">
            <span>{{ item.major || '专业未填写' }}</span>
            <span>{{ item.dateRange || '时间未填写' }}</span>
          </div>
          <p v-if="item.description" class="entry-description">
            {{ item.description }}
          </p>
        </article>
      </section>

      <section class="archive-section">
        <div class="section-heading">
          <div>
            <h3>个人技能</h3>
            <p>技能栈、工具与专业能力</p>
          </div>
        </div>
        <div class="skills-content">
          {{ archive.skills || '尚未填写个人技能' }}
        </div>
      </section>
    </div>
  </div>

  <a-modal
    v-model:open="editOpen"
    title="编辑个人档案"
    width="760px"
    ok-text="保存档案"
    cancel-text="取消"
    :confirm-loading="isSaving"
    :body-style="{ maxHeight: '70vh', overflowY: 'auto' }"
    @ok="saveArchive"
    @cancel="closeEditor"
  >
    <template v-if="draft">
      <section class="edit-section">
        <h3>基本信息</h3>
        <a-row :gutter="[16, 8]">
          <a-col :xs="24" :md="12">
            <label class="field-label">姓名</label>
            <a-input
              v-model:value="draft.basic.name"
              placeholder="请输入姓名"
            />
          </a-col>
          <a-col :xs="24" :md="12">
            <label class="field-label">求职意向</label>
            <a-input
              v-model:value="draft.basic.position"
              placeholder="例如：前端开发工程师"
            />
          </a-col>
          <a-col :xs="24" :md="12">
            <label class="field-label">联系电话</label>
            <a-input
              v-model:value="draft.basic.phone"
              placeholder="请输入联系电话"
            />
          </a-col>
          <a-col :xs="24" :md="12">
            <label class="field-label">电子邮箱</label>
            <a-input
              v-model:value="draft.basic.email"
              placeholder="请输入电子邮箱"
            />
          </a-col>
          <a-col :xs="24">
            <label class="field-label">所在城市</label>
            <a-input
              v-model:value="draft.basic.address"
              placeholder="例如：杭州"
            />
          </a-col>
        </a-row>
      </section>

      <section class="edit-section">
        <div class="section-heading">
          <h3>教育经历</h3>
          <a-button type="primary" ghost @click="addEducation">
            <template #icon><PlusOutlined /></template>
            添加教育经历
          </a-button>
        </div>
        <div v-if="!draft.educations.length" class="empty-state">
          暂无教育经历，点击上方按钮添加
        </div>
        <article
          v-for="(item, index) in draft.educations"
          :key="item.id"
          class="edit-entry"
        >
          <div class="entry-heading">
            <strong>教育经历 {{ index + 1 }}</strong>
            <a-button
              type="text"
              danger
              aria-label="删除教育经历"
              @click="removeEducation(item.id)"
            >
              <template #icon><DeleteOutlined /></template>
              删除
            </a-button>
          </div>
          <a-row :gutter="[16, 8]">
            <a-col :xs="24" :md="12">
              <label class="field-label">学校名称</label>
              <a-input v-model:value="item.school" placeholder="学校名称" />
            </a-col>
            <a-col :xs="24" :md="12">
              <label class="field-label">就读专业</label>
              <a-input v-model:value="item.major" placeholder="专业名称" />
            </a-col>
            <a-col :xs="24" :md="12">
              <label class="field-label">学历层次</label>
              <a-select
                v-model:value="item.degree"
                :options="degreeOptions.map(value => ({ label: value, value }))"
                placeholder="选择学历"
                style="width: 100%"
              />
            </a-col>
            <a-col :xs="24" :md="12">
              <label class="field-label">时间范围</label>
              <a-input
                v-model:value="item.dateRange"
                placeholder="例如：2022-09 - 2025-06"
              />
            </a-col>
            <a-col :xs="24">
              <label class="field-label">经历描述</label>
              <a-textarea
                v-model:value="item.description"
                placeholder="按要点描述在校经历、课程或成果"
                :auto-size="{ minRows: 3, maxRows: 8 }"
              />
            </a-col>
          </a-row>
        </article>
      </section>

      <section class="edit-section">
        <h3>个人技能</h3>
        <a-textarea
          v-model:value="draft.skills"
          placeholder="按行填写个人技能，例如：TypeScript、Vue 3、Node.js"
          :auto-size="{ minRows: 4, maxRows: 10 }"
        />
      </section>
    </template>
  </a-modal>
</template>

<style scoped lang="scss">
.archive-loading {
  padding: var(--space-8) 0;
  color: var(--color-text-secondary);
  text-align: center;
}

.personal-archive {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  flex: 1;
  min-height: 0;
}

.archive-content-scroll {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-5);
  min-height: 0;
  overflow-y: auto;
}

.archive-toolbar,
.section-heading,
.entry-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.archive-toolbar {
  justify-content: flex-end;
}

.save-state {
  margin-right: auto;
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
}

.archive-section,
.edit-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.edit-section {
  margin-bottom: var(--space-4);
}

.section-heading h3,
.edit-section > h3 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
}

.section-heading p {
  margin: 2px 0 0;
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
}

.basic-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.basic-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.basic-item span,
.entry-meta {
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
}

.basic-item strong,
.entry-heading {
  color: var(--color-text);
  font-size: var(--text-sm);
}

.archive-entry,
.edit-entry {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.entry-meta {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
}

.entry-description,
.skills-content {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  line-height: 1.7;
  white-space: pre-wrap;
}

.field-label {
  display: block;
  margin-bottom: 6px;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
}

.empty-state {
  padding: var(--space-4);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
  text-align: center;
}

@media (max-width: 640px) {
  .basic-grid {
    grid-template-columns: 1fr;
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .entry-meta {
    flex-direction: column;
    gap: 2px;
  }
}
</style>
