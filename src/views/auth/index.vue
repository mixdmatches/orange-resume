<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginForm from './components/LoginForm.vue'
import RegisterForm from './components/RegisterForm.vue'
import ForgotForm from './components/ForgotForm.vue'
import BrandLogo from '@/components/BrandLogo.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

/** 当前激活的 Tab：login / register */
const activeTab = ref<'login' | 'register'>('login')

/** 是否展示忘记密码面板 */
const showForgot = ref(false)

/**
 * 登录成功后的统一跳转
 * 优先跳转 query.redirect，否则跳首页
 */
function redirectAfterAuth() {
  const redirect = route.query.redirect
  router.replace(typeof redirect === 'string' ? redirect : '/app')
}

/**
 * 页面挂载时：
 * - 若已登录 → 跳首页，避免重复登录
 * - 若未登录但有残留 userInfo → 清理（401 场景）
 */
onMounted(() => {
  if (authStore.isLoggedIn) {
    router.replace('/')
  } else {
    authStore.clearAuth()
  }
})
</script>

<template>
  <div class="auth-page">
    <!-- ============ 左侧品牌区 ============ -->
    <aside class="brand-side">
      <div class="brand-content">
        <brand-logo :size="30" class="brand-logo" />
        <h1 class="brand-title">把经历写成<br />一份好简历</h1>
        <ul class="brand-points">
          <li>AI 建议可见、可拒、可撤销</li>
          <li>本地优先保存，断网也能继续写</li>
          <li>8 套模板，一键导出 PDF</li>
        </ul>
      </div>
      <span class="brand-foot">橘子简历 · AI 简历工作台</span>
    </aside>

    <!-- ============ 右侧表单区 ============ -->
    <main class="form-side">
      <div class="form-card">
        <!-- 忘记密码面板 -->
        <ForgotForm
          v-if="showForgot"
          @back="showForgot = false"
          @success="
            () => {
              showForgot = false
              activeTab = 'login'
            }
          "
        />

        <!-- 登录 / 注册面板 -->
        <template v-else>
          <header class="form-header">
            <h2 class="form-title">
              {{ activeTab === 'login' ? '欢迎回来' : '创建账号' }}
            </h2>
            <p class="form-subtitle">
              {{
                activeTab === 'login'
                  ? '登录后继续编辑你的简历'
                  : '注册后即可使用所有 AI 功能'
              }}
            </p>
          </header>

          <a-tabs
            v-model:active-key="activeTab"
            centered
            :tabbar-style="{
              marginBottom: '1.5rem',
            }"
          >
            <a-tab-pane key="login" tab="登录">
              <LoginForm
                @success="redirectAfterAuth"
                @forgot="showForgot = true"
              />
            </a-tab-pane>
            <a-tab-pane key="register" tab="注册">
              <RegisterForm @success="() => (activeTab = 'login')" />
            </a-tab-pane>
          </a-tabs>
        </template>
      </div>
    </main>
  </div>
</template>

<style scoped lang="scss">
.auth-page {
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 100vh;
  overflow: hidden;
  background: var(--color-surface);
}

/* ============ 左侧品牌区 ============ */
.brand-side {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(40px, 6vw, 72px);
  background: #0c0c0d;
  color: #fff;
  overflow: hidden;

  .brand-logo {
    color: #fff;
  }

  .brand-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
    max-width: 420px;
    margin-top: auto;
    margin-bottom: auto;
  }

  .brand-title {
    font-family: var(--font-brand);
    font-size: clamp(2rem, 3.4vw, 3rem);
    font-weight: var(--font-semibold);
    line-height: 1.18;
    letter-spacing: var(--tracking-display);
    color: #fff;
  }

  .brand-points {
    list-style: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);

    li {
      position: relative;
      padding-left: var(--space-5);
      font-size: var(--text-xs);
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.58);

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0.62em;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--color-accent);
      }
    }
  }

  .brand-foot {
    position: relative;
    z-index: 1;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.34);
  }
}

/* ============ 右侧表单区 ============ */
.form-side {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8);
  background: var(--color-surface);

  .form-card {
    width: 100%;
    max-width: 400px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-3xl);
    padding: var(--space-8) var(--space-8) var(--space-6);
  }

  .form-header {
    text-align: center;
    margin-bottom: var(--space-6);
  }

  .form-title {
    font-family: var(--font-brand);
    font-size: var(--text-3xl);
    font-weight: var(--font-semibold);
    color: var(--color-text);
    letter-spacing: var(--tracking-display);
    margin-bottom: var(--space-2);
  }

  .form-subtitle {
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }
}

/* ============ 响应式 ============ */
@media (max-width: 900px) {
  .auth-page {
    grid-template-columns: 1fr;
    height: auto;
    min-height: 100vh;
  }

  .brand-side {
    display: none;
  }

  .form-side {
    padding: var(--space-5);
    min-height: 100vh;
  }
}
</style>
