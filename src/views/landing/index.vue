<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BrandLogo from '@/components/BrandLogo.vue'
import TemplateThumb from '@/components/TemplateThumb.vue'
import { templates } from '@/template'
import { DEFAULT_RESUME } from '@/config/init-resume-data'
import type { Resume } from '@/types/resume'
import LineMdGithub from '~icons/line-md/github'

const router = useRouter()

/** 模板缩略图用的示例简历（真实模板组件渲染，非图片） */
const demoResume = { ...DEFAULT_RESUME, id: 'landing-demo' } as Resume

/** 落地页展示的模板（按行业场景挑选 8 套） */
const showcaseTemplates = templates.map(t => ({
  id: t.id,
  name: t.name,
  description: t.description,
}))

/** 顶部导航锚点 */
const navLinks = [
  { label: '能力', target: 'capabilities' },
  { label: '模板', target: 'templates' },
  { label: 'AI 面试', target: 'interview' },
  { label: '常见问题', target: 'faq' },
]

/** 导航到应用（未登录时由路由守卫转到登录页） */
const goToApp = () => router.push('/my-resume')
/** 导航到模板中心 */
const goToTemplates = () => router.push('/template')

/** 滚动到页内锚点 */
const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

/** 滚动检测：导航栏背景切换 */
const scrolled = ref(false)
const updateScrolled = () => {
  scrolled.value = window.scrollY > 12
}

/** Hero 演示区：AI 建议「建议 → 已采纳」的状态循环 */
const aiApplied = ref(false)
let aiTimer: ReturnType<typeof setTimeout> | null = null
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 循环推进演示状态，让用户看见建议被采纳的完整过程 */
const scheduleAiDemo = () => {
  aiTimer = setTimeout(
    () => {
      aiApplied.value = !aiApplied.value
      scheduleAiDemo()
    },
    aiApplied.value ? 3200 : 4600,
  )
}

onMounted(() => {
  updateScrolled()
  window.addEventListener('scroll', updateScrolled, { passive: true })
  if (!prefersReducedMotion()) scheduleAiDemo()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScrolled)
  if (aiTimer) clearTimeout(aiTimer)
})

/** FAQ 展开状态：单开 */
const activeFaq = ref<number | null>(0)
const toggleFaq = (i: number) => {
  activeFaq.value = activeFaq.value === i ? null : i
}

const faqs = [
  {
    q: '使用橘子简历需要付费吗？',
    a: '核心功能完全免费，包括简历创建、AI 润色、8 套模板与 PDF 导出。',
  },
  {
    q: '简历数据存在哪里？',
    a: '每次编辑先写入当前设备的本地缓存，联网后自动同步到云端；断网时可以继续编辑，恢复网络后自动补齐。AI 只处理你选中的文本片段，不会上传整份简历。',
  },
  {
    q: '支持哪些导出格式？',
    a: 'PDF 用于投递，JSON 用于完整数据备份与迁移。导出前会先等字体与图片加载完成，避免出现断行或空白。',
  },
  {
    q: '换设备后还能继续编辑吗？',
    a: '可以。登录同一账号即可拉取云端版本；本地缓存作为离线副本保留，联网后自动对齐。',
  },
]

/** 规格行：全部来自产品本身的事实，不做营销数字 */
const specs = [
  { value: '8 套', label: '可直接投递的排版模板' },
  { value: '2 种', label: '导出格式 · PDF / JSON' },
  { value: '0 元', label: '核心功能完全免费' },
  { value: '本地', label: '断网也能继续编辑' },
]

/** 当前年份用于页脚 */
const year = computed(() => new Date().getFullYear())
</script>

<template>
  <div class="landing">
    <!-- ================= 导航 ================= -->
    <header class="nav" :class="{ scrolled }">
      <div class="nav-inner">
        <button
          class="nav-brand"
          aria-label="回到首页"
          @click="router.push('/')"
        >
          <brand-logo :size="26" />
        </button>

        <nav class="nav-links" aria-label="页面导航">
          <button
            v-for="link in navLinks"
            :key="link.target"
            class="nav-link"
            @click="scrollTo(link.target)"
          >
            {{ link.label }}
          </button>
        </nav>

        <div class="nav-actions">
          <a
            class="nav-ghost"
            href="https://github.com/mixdmatches/orange-resume"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub 仓库"
          >
            <line-md-github />
          </a>
          <button class="btn btn-dark nav-cta" @click="goToApp">
            免费开始写简历
          </button>
        </div>
      </div>
    </header>

    <main>
      <!-- ================= 首屏 ================= -->
      <section class="hero">
        <div class="container">
          <h1 class="hero-title">
            <span class="line">把「负责过」</span>
            <span class="line line-accent">写成「做到过」</span>
          </h1>

          <p class="hero-sub">
            橘子简历用 AI
            把流水账翻译成成果：改写建议可见、可拒、可撤销；内容先存在本机，
            断网也能接着写；8 套模板一键导出 PDF。
          </p>

          <div class="hero-actions">
            <button class="btn btn-dark btn-lg" @click="goToApp">
              免费开始写简历
              <svg
                class="ico"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
            <button class="btn btn-quiet btn-lg" @click="goToTemplates">
              先看看模板
            </button>
          </div>

          <p class="hero-meta">免费使用 · 无需支付信息 · 全程在浏览器内完成</p>

          <!-- 产品界面演示：真实编辑器布局 + 真实模板渲染 -->
          <div class="demo">
            <div class="demo-window">
              <div class="demo-bar">
                <div class="demo-dots" aria-hidden="true">
                  <i></i><i></i><i></i>
                </div>
                <div class="demo-tabs">
                  <span class="is-active">编辑</span>
                  <span>预览</span>
                  <span>导出</span>
                </div>
                <div class="demo-save">
                  <span class="save-dot" aria-hidden="true"></span>
                  已保存到本机
                </div>
              </div>

              <div class="demo-body">
                <aside class="demo-rail" aria-hidden="true">
                  <span class="is-active">基础信息</span>
                  <span>教育经历</span>
                  <span>实习经历</span>
                  <span>项目经历</span>
                  <span>技能</span>
                  <span>自定义</span>
                </aside>

                <div class="demo-form">
                  <div class="demo-form-head">
                    <span>实习经历</span>
                    <span class="demo-count">第 1 段 / 共 2 段</span>
                  </div>
                  <div class="demo-field">
                    <label>公司</label>
                    <div class="mock-input">杭州云舟科技</div>
                  </div>
                  <div class="demo-field">
                    <label>职位</label>
                    <div class="mock-input">前端开发实习生</div>
                  </div>
                  <div class="demo-field">
                    <label>工作内容</label>
                    <div class="mock-textarea">
                      负责数据看板的前端开发，参与需求评审与联调。
                    </div>
                  </div>
                  <span class="demo-hint"
                    >按 Ctrl + Enter 让 AI 润色这一段</span
                  >
                </div>

                <div class="demo-paper">
                  <template-thumb
                    :resume="demoResume"
                    template-id="classic"
                    :scale="0.42"
                  />
                  <span class="demo-paper-tag">A4 · 经典模板</span>
                </div>
              </div>

              <!-- AI 建议卡：建议 → 已采纳 的状态循环 -->
              <div class="demo-ai" :class="{ applied: aiApplied }">
                <div class="demo-ai-head">
                  <span class="ai-tag">AI 建议</span>
                  <span class="ai-state">{{
                    aiApplied ? '已应用到简历' : '润色这一句'
                  }}</span>
                </div>
                <p class="ai-origin">负责数据看板的前端开发</p>
                <p class="ai-rewrite">
                  主导数据看板重构，接口响应从 1.2s 降至 380ms
                </p>
                <div class="demo-ai-foot">
                  <button
                    class="ai-btn ai-btn-main"
                    :disabled="aiApplied"
                    @click="aiApplied = true"
                  >
                    {{ aiApplied ? '已采纳' : '采纳改写' }}
                  </button>
                  <button
                    class="ai-btn"
                    :disabled="aiApplied"
                    @click="aiApplied = false"
                  >
                    忽略
                  </button>
                  <span class="ai-note">可随时撤销</span>
                </div>
              </div>
            </div>
            <p class="demo-caption">界面示意 · 示例内容为演示数据</p>
          </div>
        </div>
      </section>

      <!-- ================= 规格行 ================= -->
      <section class="specs" aria-label="产品规格">
        <div class="container specs-inner">
          <div v-for="s in specs" :key="s.value" class="spec">
            <span class="spec-value">{{ s.value }}</span>
            <span class="spec-label">{{ s.label }}</span>
          </div>
        </div>
      </section>

      <!-- ================= 能力 1：AI 建议 ================= -->
      <section id="capabilities" class="feature">
        <div class="container feature-grid">
          <div class="feature-text">
            <h2 class="h2">AI 给建议，<br />你按采纳</h2>
            <p class="body">
              润色、纠错、岗位匹配都以建议卡出现：改了什么、为什么改、替换后长什么样，
              全部摊开给你看。你不点采纳，简历一个字都不会变。
            </p>
            <ul class="fine-list">
              <li>原文与改写并排对比，改动高亮</li>
              <li>每条建议独立撤销，不牵连其他段落</li>
              <li>只发送你选中的片段，不上传整份简历</li>
            </ul>
          </div>

          <div class="feature-media">
            <div class="score-card">
              <div class="score-head">
                <span class="score-title">简历体检</span>
                <span class="score-badge">A-</span>
              </div>
              <div class="score-row">
                <span class="score-dot is-warn"></span>
                <div>
                  <p class="score-item">3 段经历缺少量化结果</p>
                  <p class="score-hint">建议补充耗时、规模或提升幅度</p>
                </div>
                <button class="score-action">去修改</button>
              </div>
              <div class="score-row">
                <span class="score-dot is-warn"></span>
                <div>
                  <p class="score-item">「负责」出现 6 次</p>
                  <p class="score-hint">可替换为主导 / 搭建 / 优化</p>
                </div>
                <button class="score-action">去修改</button>
              </div>
              <div class="score-row">
                <span class="score-dot is-ok"></span>
                <div>
                  <p class="score-item">与目标岗位匹配 4 项关键词</p>
                  <p class="score-hint">前端工程化、数据可视化、Node.js</p>
                </div>
                <button class="score-action">查看</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= 能力 2：本地优先 ================= -->
      <section class="feature">
        <div class="container feature-grid feature-reverse">
          <div class="feature-text">
            <h2 class="h2">断网时，<br />它还在</h2>
            <p class="body">
              每次输入先写进本机，再在联网时同步到云端。地铁里、面试楼下改两句话，
              不会因为网络丢内容，也不会因为加载转圈写不下去。
            </p>
            <ul class="fine-list">
              <li>输入即保存，不依赖网络往返</li>
              <li>恢复联网后自动补齐离线修改</li>
              <li>列表页直接读本地缓存，打开不等待</li>
            </ul>
          </div>

          <div class="feature-media">
            <div class="sync-card">
              <div class="sync-head">
                <span class="sync-title">我的简历 · 2025 届前端</span>
                <span class="sync-pill">离线</span>
              </div>
              <ol class="sync-timeline">
                <li class="is-done">
                  <span class="sync-node"></span>
                  <div>
                    <p>已保存到本机</p>
                    <span>12:04 · 刚刚输入的内容</span>
                  </div>
                </li>
                <li class="is-now">
                  <span class="sync-node"></span>
                  <div>
                    <p>当前离线，等待联网</p>
                    <span>3 处修改已排队</span>
                  </div>
                </li>
                <li>
                  <span class="sync-node"></span>
                  <div>
                    <p>同步到云端</p>
                    <span>联网后自动执行</span>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= 能力 3：AI 模拟面试 ================= -->
      <section id="interview" class="interview">
        <div class="container interview-grid">
          <div class="interview-text">
            <h2 class="h2">面试前，<br />先在这里练一轮</h2>
            <p class="body body-inverse">
              AI
              会顺着你的简历继续追问，像真实面试一样往下挖。结束后给出评分点与
              问题清单，让你知道下一轮该补哪一块。
            </p>
            <button class="btn btn-light" @click="goToApp">
              进入模拟面试
              <svg
                class="ico"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          <div class="chat">
            <div class="chat-row">
              <span class="chat-who">面试官</span>
              <p class="chat-bubble">
                你说主导了看板重构，当时为什么先动接口层，而不是先改图表组件？
              </p>
            </div>
            <div class="chat-row is-self">
              <span class="chat-who">我</span>
              <p class="chat-bubble">
                因为瓶颈在聚合查询，单次请求要 1.2 秒，前端渲染只占 200
                毫秒左右。
              </p>
            </div>
            <div class="chat-row">
              <span class="chat-who">面试官</span>
              <p class="chat-bubble">
                如果数据量再涨十倍，你的方案还能撑住吗？说说你会怎么验证。
              </p>
            </div>
            <div class="chat-result">
              <span>本轮评分</span>
              <strong>82</strong>
              <span class="chat-result-note">追问方向：技术选型依据</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= 模板 ================= -->
      <section id="templates" class="templates">
        <div class="container">
          <div class="section-head">
            <h2 class="h2">八套模板，<br />都是能直接投的排版</h2>
            <button class="link-more" @click="goToTemplates">
              查看全部模板
              <svg
                class="ico"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          <div class="template-rail">
            <button
              v-for="t in showcaseTemplates"
              :key="t.id"
              class="tpl-card"
              @click="goToTemplates"
            >
              <span class="tpl-paper">
                <template-thumb
                  :resume="demoResume"
                  :template-id="t.id"
                  fit="width"
                />
              </span>
              <span class="tpl-meta">
                <span class="tpl-name">{{ t.name }}</span>
                <span class="tpl-desc">{{ t.description }}</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      <!-- ================= FAQ ================= -->
      <section id="faq" class="faq">
        <div class="container faq-grid">
          <h2 class="h2 faq-title">你可能<br />想知道</h2>

          <div class="faq-list">
            <div
              v-for="(item, i) in faqs"
              :key="item.q"
              class="faq-item"
              :class="{ open: activeFaq === i }"
            >
              <button
                class="faq-q"
                :aria-expanded="activeFaq === i"
                @click="toggleFaq(i)"
              >
                <span>{{ item.q }}</span>
                <svg
                  class="faq-ico"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 12h12M12 6v12" class="faq-ico-v" />
                </svg>
              </button>
              <div class="faq-a">
                <p>{{ item.a }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= CTA ================= -->
      <section class="cta">
        <div class="container cta-inner">
          <h2 class="cta-title">现在，写一份<br />能被读完的简历</h2>
          <div class="cta-side">
            <p class="cta-note">登录后即可开始 · 免费 · 自动保存</p>
            <button class="btn btn-dark btn-lg" @click="goToApp">
              免费开始写简历
              <svg
                class="ico"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
      </section>
    </main>

    <!-- ================= 页脚 ================= -->
    <footer class="footer">
      <div class="container footer-main">
        <div class="footer-brand">
          <brand-logo :size="24" />
          <p>把经历写成一份好简历。</p>
        </div>

        <nav class="footer-links" aria-label="页脚导航">
          <div>
            <span class="footer-label">产品</span>
            <button @click="goToTemplates">模板中心</button>
            <button @click="goToApp">我的简历</button>
            <button @click="goToApp">求职看板</button>
          </div>
          <div>
            <span class="footer-label">资源</span>
            <a
              href="https://github.com/mixdmatches/orange-resume"
              target="_blank"
              rel="noreferrer"
              >GitHub 仓库</a
            >
            <button @click="scrollTo('faq')">常见问题</button>
            <button @click="scrollTo('capabilities')">产品能力</button>
          </div>
        </nav>
      </div>

      <div class="container footer-bottom">
        <span>© {{ year }} 橘子简历</span>
        <span>用 AI 陪你写完第一份简历</span>
      </div>
    </footer>
  </div>
</template>

<style scoped lang="scss">
/* ================= 基础布局 ================= */
.landing {
  min-height: 100vh;
  background: var(--color-surface);
  color: var(--color-text);
  font-family: var(--font-sans);
  overflow-x: clip;
}

.container {
  width: 100%;
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 var(--space-8);

  @media (max-width: 768px) {
    padding: 0 var(--space-5);
  }
}

.h2 {
  font-family: var(--font-brand);
  font-size: clamp(1.75rem, 3.2vw, 2.75rem);
  font-weight: var(--font-semibold);
  line-height: 1.18;
  letter-spacing: var(--tracking-display);
  color: var(--color-text);
}

.body {
  margin-top: var(--space-5);
  max-width: 30em;
  font-size: var(--text-sm);
  line-height: 1.8;
  color: var(--color-text-secondary);
}

.body-inverse {
  color: rgba(255, 255, 255, 0.66);
}

.ico {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

/* ================= 按钮 ================= */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: 40px;
  padding: 0 var(--space-5);
  border: 1px solid transparent;
  border-radius: var(--radius-full);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background var(--duration-base) var(--ease-out),
    color var(--duration-base) var(--ease-out),
    border-color var(--duration-base) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);

  &:active {
    transform: scale(0.985);
  }

  &.btn-lg {
    height: 48px;
    padding: 0 var(--space-6);
    font-size: var(--text-sm);
  }
}

.btn-dark {
  background: var(--color-text);
  color: var(--color-text-inverse);

  &:hover {
    background: #292927;
  }
}

.btn-quiet {
  background: transparent;
  color: var(--color-text);
  border-color: var(--color-border);

  &:hover {
    background: var(--color-bg-muted);
    border-color: var(--color-border-strong);
  }
}

.btn-light {
  background: var(--color-text-inverse);
  color: #101010;
  margin-top: var(--space-8);

  &:hover {
    background: #e9e9e4;
  }
}

/* ================= 导航 ================= */
.nav {
  position: fixed;
  inset: 0 0 auto;
  z-index: var(--z-sticky);
  height: var(--nav-height);
  display: flex;
  align-items: center;
  background: transparent;
  border-bottom: 1px solid transparent;
  transition:
    background var(--duration-base) var(--ease-out),
    border-color var(--duration-base) var(--ease-out);

  &.scrolled {
    background: var(--color-surface);
    border-bottom-color: var(--color-border);
  }
}

.nav-inner {
  width: 100%;
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 var(--space-8);
  display: flex;
  align-items: center;
  gap: var(--space-8);

  @media (max-width: 768px) {
    padding: 0 var(--space-5);
    gap: var(--space-4);
  }
}

.nav-brand {
  flex-shrink: 0;
  display: inline-flex;
  transition: opacity var(--duration-fast) var(--ease-out);

  &:hover {
    opacity: 0.7;
  }
}

.nav-links {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-left: var(--space-4);

  @media (max-width: 900px) {
    display: none;
  }
}

.nav-link {
  height: 34px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  transition:
    background var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);

  &:hover {
    background: var(--color-bg-muted);
    color: var(--color-text);
  }
}

.nav-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.nav-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  color: var(--color-text-secondary);
  transition:
    background var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);

  svg {
    width: 18px;
    height: 18px;
  }

  &:hover {
    background: var(--color-bg-muted);
    color: var(--color-text);
  }

  @media (max-width: 640px) {
    display: none;
  }
}

.nav-cta {
  height: 36px;
  padding: 0 var(--space-4);

  @media (max-width: 480px) {
    height: 34px;
    padding: 0 var(--space-3);
    font-size: 13px;
  }
}

/* ================= 首屏 ================= */
.hero {
  padding: calc(var(--nav-height) + 88px) 0 0;
  background:
    radial-gradient(
      ellipse 60% 40% at 50% 0%,
      rgba(255, 90, 31, 0.07),
      transparent 70%
    ),
    var(--color-surface);

  @media (max-width: 768px) {
    padding-top: calc(var(--nav-height) + 48px);
  }
}

.hero-title {
  font-family: var(--font-brand);
  font-size: var(--text-display-lg);
  font-weight: var(--font-semibold);
  line-height: var(--leading-display);
  letter-spacing: var(--tracking-display);
  color: var(--color-text);

  .line {
    display: block;
    animation: hero-rise 0.9s var(--ease-out) both;
  }

  .line-accent {
    color: var(--color-text);
    animation-delay: 80ms;
  }
}

.hero-sub {
  margin-top: var(--space-6);
  max-width: 34em;
  font-size: clamp(0.95rem, 1.15vw, 1.0625rem);
  line-height: 1.8;
  color: var(--color-text-secondary);
  animation: hero-rise 0.9s var(--ease-out) 160ms both;
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

.hero-meta {
  margin-top: var(--space-4);
  font-size: 13px;
  color: var(--color-text-tertiary);
  animation: hero-rise 0.9s var(--ease-out) 300ms both;
}

@keyframes hero-rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* ================= 产品演示面板 ================= */
.demo {
  margin-top: clamp(48px, 6vw, 80px);
  animation: hero-rise 1s var(--ease-out) 360ms both;
}

.demo-window {
  position: relative;
  border-radius: var(--radius-3xl);
  background: var(--color-band-dark);
  padding: 10px;
  box-shadow:
    0 0 0 1px var(--color-hairline),
    var(--shadow-lg);
}

.demo-bar {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  height: 44px;
  padding: 0 var(--space-4);
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

.demo-dots {
  display: flex;
  gap: 6px;

  i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.16);
  }
}

.demo-tabs {
  display: flex;
  gap: var(--space-4);

  .is-active {
    color: #fff;
  }
}

.demo-save {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.save-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;
}

.demo-body {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 372px;
  background: #fff;
  border-radius: 18px;
  overflow: hidden;
  min-height: 508px;
}

.demo-rail {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--space-4) var(--space-2);
  background: #f7f7f4;
  border-right: 1px solid #eceae5;
  font-size: 12px;
  color: #7c7c75;

  span {
    padding: 7px var(--space-3);
    border-radius: 8px;
  }

  .is-active {
    background: #fff;
    color: #101010;
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(16, 16, 16, 0.06);
  }
}

.demo-form {
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.demo-form-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: #101010;
  margin-bottom: var(--space-1);

  .demo-count {
    font-size: 11px;
    font-weight: 400;
    color: #8a8a83;
  }
}

.demo-field {
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    font-size: 11px;
    color: #8a8a83;
  }
}

.mock-input,
.mock-textarea {
  border: 1px solid #e7e5df;
  border-radius: 8px;
  background: #fff;
  padding: 8px 10px;
  font-size: 12.5px;
  line-height: 1.6;
  color: #3d3d39;
}

.mock-textarea {
  min-height: 74px;
}

.demo-hint {
  margin-top: auto;
  font-size: 11px;
  color: #767670;
}

.demo-paper {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: var(--space-5) 0;
  background: #f1f1ec;
  border-left: 1px solid #eceae5;
  overflow: hidden;

  :deep(.thumb-viewport) {
    box-shadow: 0 12px 32px -18px rgba(16, 16, 16, 0.4);
  }
}

.demo-paper-tag {
  position: absolute;
  bottom: var(--space-3);
  left: 50%;
  transform: translateX(-50%);
  font-size: 10.5px;
  color: #8a8a83;
  white-space: nowrap;
}

/* AI 建议卡 */
.demo-ai {
  position: absolute;
  right: 26px;
  bottom: 26px;
  width: 316px;
  padding: var(--space-4);
  background: #fff;
  border: 1px solid #efe9e4;
  border-radius: var(--radius-lg);
  box-shadow: 0 24px 48px -24px rgba(16, 16, 16, 0.45);
  transition:
    box-shadow var(--duration-slow) var(--ease-out),
    border-color var(--duration-slow) var(--ease-out);

  &.applied {
    border-color: #f3d7c7;
    box-shadow: 0 24px 48px -24px rgba(255, 90, 31, 0.35);
  }
}

.demo-ai-head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.ai-tag {
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--color-accent-soft);
  color: var(--color-accent-text);
  font-size: 11px;
  font-weight: 600;
}

.ai-state {
  font-size: 11px;
  color: #8a8a83;
}

.ai-origin,
.ai-rewrite {
  font-size: 12.5px;
  line-height: 1.65;
}

.ai-origin {
  color: #a3a39c;
  text-decoration: line-through;
  text-decoration-color: #d8c6bb;
  max-height: 44px;
  overflow: hidden;
  transition:
    max-height var(--duration-slow) var(--ease-out),
    opacity var(--duration-slow) var(--ease-out);
}

.ai-rewrite {
  margin-top: 6px;
  color: #101010;
  background: linear-gradient(transparent 62%, #ffe2d3 62%);
}

.applied {
  .ai-origin {
    max-height: 0;
    opacity: 0;
    margin: 0;
  }
}

.demo-ai-foot {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-3);
}

.ai-btn {
  height: 28px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-full);
  border: 1px solid #e7e5df;
  background: #fff;
  font-size: 12px;
  color: #5c5c57;
  cursor: pointer;
  transition:
    background var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);

  &:hover:not(:disabled) {
    background: #f7f7f4;
  }

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
}

.ai-btn-main {
  background: #101010;
  border-color: #101010;
  color: #fff;

  &:hover:not(:disabled) {
    background: #292927;
  }
}

.ai-note {
  margin-left: auto;
  font-size: 10.5px;
  color: #767670;
}

.demo-caption {
  margin-top: var(--space-3);
  text-align: right;
  font-size: 12px;
  color: var(--color-text-tertiary);
}

/* ================= 规格行 ================= */
.specs {
  margin-top: clamp(56px, 7vw, 96px);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.specs-inner {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}

.spec {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: var(--space-6) var(--space-5);

  & + & {
    border-left: 1px solid var(--color-border);
  }

  &:first-child {
    padding-left: 0;
  }

  &:last-child {
    padding-right: 0;
  }
}

.spec-value {
  font-family: var(--font-brand);
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-display);
  font-variant-numeric: tabular-nums;
}

.spec-label {
  font-size: 13px;
  line-height: 1.5;
  color: var(--color-text-secondary);
}

/* ================= 功能区 ================= */
.feature {
  padding: clamp(72px, 9vw, 128px) 0 0;
}

.feature-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: center;
}

.feature-reverse {
  .feature-text {
    order: 2;
  }

  .feature-media {
    order: 1;
  }
}

.fine-list {
  margin-top: var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  list-style: none;
  padding: 0;

  li {
    position: relative;
    padding-left: var(--space-6);
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.6;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0.55em;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      border: 1.5px solid var(--color-accent);
    }
  }
}

.feature-media {
  min-width: 0;
}

/* 简历体检卡 */
.score-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
}

.score-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.score-title {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
}

.score-badge {
  font-family: var(--font-brand);
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  color: var(--color-accent);
  font-variant-numeric: tabular-nums;
}

.score-row {
  display: grid;
  grid-template-columns: 14px minmax(0, 1fr) auto;
  gap: var(--space-3);
  align-items: start;
  padding: var(--space-4) 0;
  border-bottom: 1px solid var(--color-border);

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
}

.score-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 7px;

  &.is-warn {
    background: var(--color-accent);
  }

  &.is-ok {
    background: var(--color-success);
  }
}

.score-item {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--color-text);
}

.score-hint {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--color-text-tertiary);
}

.score-action {
  height: 28px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: transparent;
  font-size: 12px;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);

  &:hover {
    border-color: var(--color-border-strong);
    color: var(--color-text);
  }
}

/* 同步卡 */
.sync-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
}

.sync-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.sync-title {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sync-pill {
  flex-shrink: 0;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  background: var(--color-bg-muted);
  font-size: 11px;
  color: var(--color-text-secondary);
}

.sync-timeline {
  list-style: none;
  padding: 0;
  margin-top: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  li {
    position: relative;
    display: grid;
    grid-template-columns: 12px minmax(0, 1fr);
    gap: var(--space-3);
    padding-left: var(--space-1);

    &:not(:last-child)::after {
      content: '';
      position: absolute;
      left: 6px;
      top: 18px;
      bottom: calc(var(--space-5) * -1);
      width: 1px;
      background: var(--color-border);
    }

    p {
      font-size: 13px;
      font-weight: var(--font-medium);
      color: var(--color-text-tertiary);
    }

    span:not(.sync-node) {
      display: block;
      margin-top: 3px;
      font-size: 12px;
      color: var(--color-text-tertiary);
    }

    &.is-done {
      .sync-node {
        background: var(--color-success);
        border-color: var(--color-success);
      }

      p {
        color: var(--color-text);
      }
    }

    &.is-now {
      .sync-node {
        border-color: var(--color-accent);
        box-shadow: 0 0 0 4px var(--color-accent-soft);
      }

      p {
        color: var(--color-text);
      }
    }
  }
}

.sync-node {
  width: 11px;
  height: 11px;
  margin-top: 4px;
  border-radius: 50%;
  border: 1.5px solid var(--color-border-strong);
  background: var(--color-surface);
}

/* ================= 面试区 ================= */
.interview {
  margin-top: clamp(80px, 10vw, 140px);
  padding: clamp(64px, 8vw, 112px) 0;
  background: var(--color-band-dark);
  color: #fff;
}

.interview-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: clamp(40px, 6vw, 96px);
  align-items: center;
}

.interview-text .h2 {
  color: #fff;
}

.chat {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-width: 520px;
  justify-self: end;
}

.chat-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;

  &.is-self {
    align-items: flex-end;

    .chat-bubble {
      background: #fff;
      color: #101010;
      border-color: transparent;
    }
  }
}

.chat-who {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.55);
}

.chat-bubble {
  max-width: 88%;
  padding: var(--space-3) var(--space-4);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  font-size: 13.5px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.86);
}

.chat-result {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  margin-top: var(--space-2);
  padding-top: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);

  strong {
    font-family: var(--font-brand);
    font-size: var(--text-xl);
    font-weight: var(--font-semibold);
    color: #fff;
    font-variant-numeric: tabular-nums;
  }
}

.chat-result-note {
  margin-left: auto;
  text-align: right;
}

/* ================= 模板 ================= */
.templates {
  padding: clamp(72px, 9vw, 128px) 0;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-6);
  margin-bottom: var(--space-10);

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
  }
}

.link-more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  padding: 6px 0;
  transition: color var(--duration-fast) var(--ease-out);

  &:hover {
    color: var(--color-text);
  }

  .ico {
    width: 16px;
    height: 16px;
    transition: transform var(--duration-base) var(--ease-out);
  }

  &:hover .ico {
    transform: translateX(3px);
  }
}

.template-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-5);

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
}

.tpl-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  background: var(--color-surface);
  text-align: left;
  cursor: pointer;
  transition:
    border-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);

  &:hover {
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-md);
    transform: translateY(-3px);
  }

  &:nth-child(n + 5) {
    @media (max-width: 768px) {
      display: none;
    }
  }
}

.tpl-paper {
  display: block;
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  background: var(--color-bg-muted);
  overflow: hidden;

  :deep(.thumb-viewport) {
    margin: 0 auto;
    box-shadow: 0 10px 24px -16px rgba(16, 16, 16, 0.4);
  }
}

.tpl-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 var(--space-2);
  min-width: 0;
}

.tpl-name {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.tpl-desc {
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--color-text-tertiary);
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  min-height: 2.9em;
}

/* ================= FAQ ================= */
.faq {
  padding: 0 0 clamp(72px, 9vw, 128px);
}

.faq-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.55fr) minmax(0, 1fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;
}

.faq-title {
  position: sticky;
  top: calc(var(--nav-height) + var(--space-8));
}

.faq-list {
  border-top: 1px solid var(--color-border);
}

.faq-item {
  border-bottom: 1px solid var(--color-border);
}

.faq-q {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-5) 0;
  text-align: left;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text);
  cursor: pointer;
  transition: color var(--duration-fast) var(--ease-out);

  &:hover {
    color: var(--color-text-secondary);
  }
}

.faq-ico {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--color-text-tertiary);
  transition: transform var(--duration-slow) var(--ease-out);
}

.faq-item.open .faq-ico {
  transform: rotate(135deg);
  color: var(--color-text);
}

.faq-a {
  overflow: hidden;
  max-height: 0;
  opacity: 0;
  transition:
    max-height var(--duration-slow) var(--ease-out),
    opacity var(--duration-base) var(--ease-out);

  p {
    padding: 0 var(--space-8) var(--space-5) 0;
    font-size: var(--text-xs);
    line-height: 1.8;
    color: var(--color-text-secondary);
  }

  .faq-item.open & {
    max-height: 320px;
    opacity: 1;
  }
}

/* ================= CTA ================= */
.cta {
  background: var(--color-accent);
  color: #101010;
}

.cta-inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-10);
  padding-top: clamp(64px, 8vw, 112px);
  padding-bottom: clamp(64px, 8vw, 112px);

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-8);
  }
}

.cta-title {
  font-family: var(--font-brand);
  font-size: clamp(2rem, 5vw, 4rem);
  font-weight: var(--font-semibold);
  line-height: 1.08;
  letter-spacing: var(--tracking-display);
  color: #101010;
}

.cta-side {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  flex-shrink: 0;

  @media (max-width: 768px) {
    width: 100%;
  }
}

.cta-note {
  font-size: 13px;
  color: rgba(16, 16, 16, 0.62);
}

.cta .btn-dark:hover {
  background: #000;
}

/* ================= 页脚 ================= */
.footer {
  padding: var(--space-16) 0 var(--space-8);
  background: var(--color-surface);
}

.footer-main {
  display: flex;
  justify-content: space-between;
  gap: var(--space-10);
  padding-bottom: var(--space-10);
  border-bottom: 1px solid var(--color-border);

  @media (max-width: 768px) {
    flex-direction: column;
    gap: var(--space-8);
  }
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  p {
    font-size: 13px;
    color: var(--color-text-tertiary);
  }
}

.footer-links {
  display: flex;
  gap: clamp(40px, 8vw, 96px);

  div {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  button,
  a {
    font-size: 13px;
    color: var(--color-text-secondary);
    text-align: left;
    transition: color var(--duration-fast) var(--ease-out);

    &:hover {
      color: var(--color-text);
    }
  }
}

.footer-label {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding-top: var(--space-6);
  font-size: 12px;
  color: var(--color-text-tertiary);

  @media (max-width: 560px) {
    flex-direction: column;
    gap: var(--space-2);
  }
}

/* ================= 响应式 ================= */
@media (max-width: 1080px) {
  .demo-body {
    grid-template-columns: 84px minmax(0, 1fr) 320px;
  }

  .demo-paper :deep(.thumb-viewport) {
    transform: scale(0.86);
    transform-origin: top center;
  }
}

@media (max-width: 900px) {
  .feature-grid,
  .interview-grid,
  .faq-grid {
    grid-template-columns: 1fr;
  }

  .feature-reverse {
    .feature-text,
    .feature-media {
      order: 0;
    }
  }

  .faq-title {
    position: static;
  }

  .chat {
    justify-self: stretch;
    max-width: none;
  }
}

@media (max-width: 768px) {
  .hero-actions {
    flex-wrap: wrap;
  }

  .specs-inner {
    grid-template-columns: 1fr 1fr;
  }

  .spec {
    padding: var(--space-5) var(--space-4);

    &:first-child {
      padding-left: var(--space-4);
    }

    &:last-child {
      padding-right: var(--space-4);
    }

    &:nth-child(odd) {
      border-left: none;
    }

    &:nth-child(n + 3) {
      border-top: 1px solid var(--color-border);
    }
  }

  .demo-body {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }

  .demo-rail,
  .demo-paper {
    display: none;
  }

  .demo-ai {
    position: static;
    width: auto;
    margin: var(--space-4) var(--space-5) var(--space-5);
    box-shadow: var(--shadow-md);
  }

  .demo-caption {
    text-align: left;
  }
}

/* ================= 动效降级 ================= */
@media (prefers-reduced-motion: reduce) {
  .hero-title .line,
  .hero-sub,
  .hero-actions,
  .hero-meta,
  .demo {
    animation: none;
  }

  .demo-ai,
  .ai-origin,
  .faq-a,
  .faq-ico,
  .ico {
    transition: none;
  }
}
</style>
