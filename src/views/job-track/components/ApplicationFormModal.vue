<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import dayjs, { type Dayjs } from 'dayjs'
import { getResumeListApi } from '@/api/resume'
import type { ResumeSummary } from '@/types/resume'
import type { ApplicationFormData, JobApplication } from '@/types/job-track'
import { STATUS_LIST } from '@/constants/job-track'

const props = defineProps<{
  open: boolean
  /** 编辑时传入原记录，新建时为 null */
  initialData?: JobApplication | null
  /** 提交中：OK 按钮显示 loading，防止重复提交 */
  submitting?: boolean
}>()

const emit = defineEmits<{
  'update:open': [open: boolean]
  submit: [data: ApplicationFormData, id?: string]
}>()

const resumeOptions = ref<ResumeSummary[]>([])
const loadingResume = ref(false)
/** 关联简历已被删除时的原名称，用于在表单顶部提示 */
const removedResumeName = ref('')
/** a-form 实例，用于提交前校验 */
const formRef = ref()

/** 表单数据 */
const form = ref<ApplicationFormData>({
  resumeId: '',
  resumeTitle: '',
  company: '',
  position: '',
  jdText: '',
  status: 'applied',
  applyDate: Date.now(),
  note: '',
})

/** a-date-picker 绑定的 dayjs 对象（组件要求 dayjs 类型） */
const applyDateValue = ref<Dayjs>(dayjs())

const isEdit = computed(() => !!props.initialData)

/** 必填校验规则：仅公司 / 岗位必填，状态与日期均有默认值 */
const rules = {
  company: [{ required: true, message: '请填写公司名称' }],
  position: [{ required: true, message: '请填写目标岗位' }],
}

/** 加载简历列表供下拉选择，失败不阻塞表单 */
async function loadResumes() {
  loadingResume.value = true
  try {
    const res = await getResumeListApi()
    resumeOptions.value = res.list
    // 编辑场景：关联的简历已被删除，自动解除关联并提示，避免保存时后端报错
    const rid = form.value.resumeId
    if (rid && !res.list.some(r => r.id === rid)) {
      removedResumeName.value = form.value.resumeTitle || '原简历'
      form.value.resumeId = ''
      form.value.resumeTitle = ''
    }
  } catch {
    resumeOptions.value = []
  } finally {
    loadingResume.value = false
  }
}

/** 打开弹窗时重置表单：编辑回填，新建置空，并清除上次校验状态 */
watch(
  () => props.open,
  open => {
    if (!open) return
    removedResumeName.value = ''
    loadResumes()
    if (props.initialData) {
      form.value = { ...props.initialData }
      applyDateValue.value = dayjs(props.initialData.applyDate)
    } else {
      form.value = {
        resumeId: '',
        resumeTitle: '',
        company: '',
        position: '',
        jdText: '',
        status: 'applied',
        applyDate: Date.now(),
        note: '',
      }
      applyDateValue.value = dayjs()
    }
    // 下次渲染后清除校验提示，避免上次的红字残留
    Promise.resolve().then(() => formRef.value?.clearValidate())
  },
  { immediate: true },
)

/** 选中简历后同步冗余标题，避免渲染时反复查询 */
function onResumeChange(id?: string) {
  form.value.resumeId = id ?? ''
  form.value.resumeTitle =
    resumeOptions.value.find(r => r.id === id)?.title ?? ''
}

/** 提交：a-form 校验通过后发射 submit，失败停留表单 */
async function handleOk() {
  try {
    await formRef.value?.validate()
  } catch {
    return // 校验未通过，停留在表单并显示中文提示
  }
  form.value.company = form.value.company.trim()
  form.value.position = form.value.position.trim()
  form.value.applyDate = applyDateValue.value.valueOf()
  // allow-clear 会置为 undefined，统一成空串（更新时代表解绑）
  form.value.resumeId = form.value.resumeId ?? ''
  emit('submit', { ...form.value }, props.initialData?.id)
  // 是否关闭弹窗由父组件在提交成功后控制，失败时保留表单
}
</script>

<template>
  <a-modal
    :open="open"
    :title="isEdit ? '编辑投递记录' : '新建投递记录'"
    centered
    :mask-closable="false"
    :confirm-loading="submitting"
    @update:open="emit('update:open', $event)"
    @ok="handleOk"
  >
    <a-form
      ref="formRef"
      :model="form"
      :rules="rules"
      layout="vertical"
      class="app-form"
    >
      <a-alert
        v-if="removedResumeName"
        type="warning"
        show-icon
        class="app-form__alert"
        :message="`关联的简历「${removedResumeName}」已被删除，已自动解除关联，可重新选择`"
      />
      <a-form-item label="关联简历版本" name="resumeId">
        <a-select
          v-model:value="form.resumeId"
          placeholder="选择投递时使用的简历（可选）"
          allow-clear
          :loading="loadingResume"
          :options="resumeOptions.map(r => ({ label: r.title, value: r.id }))"
          @change="onResumeChange"
        />
      </a-form-item>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="公司名称" name="company">
            <a-input
              v-model:value="form.company"
              placeholder="如：字节跳动"
              allow-clear
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="目标岗位" name="position">
            <a-input
              v-model:value="form.position"
              placeholder="如：前端开发工程师"
              allow-clear
            />
          </a-form-item>
        </a-col>
      </a-row>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="当前状态" name="status">
            <a-select
              v-model:value="form.status"
              :options="
                STATUS_LIST.map(s => ({ label: s.label, value: s.key }))
              "
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="投递日期" name="applyDate">
            <a-date-picker
              v-model:value="applyDateValue"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="岗位 JD" name="jdText">
        <a-textarea
          v-model:value="form.jdText"
          placeholder="粘贴岗位描述，便于后续回顾匹配点"
          :rows="4"
          allow-clear
        />
      </a-form-item>

      <a-form-item label="备注" name="note">
        <a-textarea
          v-model:value="form.note"
          placeholder="投递渠道、HR 联系方式、注意事项等"
          :rows="2"
          allow-clear
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<style scoped lang="scss">
.app-form {
  margin-top: var(--space-2);
}

.app-form__alert {
  margin-bottom: var(--space-4);
}
</style>
