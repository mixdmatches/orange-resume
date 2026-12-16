import { createApp } from 'vue'
import App from './App.vue'
import '@/assets/styles/index.scss'
import router from '@/router/index'
import 'ant-design-vue/dist/reset.css'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { ACCESS_TOKEN_KEY } from './utils/request'
import { storage } from './utils/storage'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(router)
app.use(pinia)
/**
 * 应用挂载前恢复用户信息
 * 若本地存在 token，异步拉取用户信息填充 store（不阻塞挂载）。
 * token 失效时由 request.ts 拦截器处理 401 跳转登录页。
 *
 * 同时启动 Local-First 同步引擎：注册 online/offline 监听，
 * 并回放上次未同步完的离线操作队列（如果有的话）。
 */
if (storage.get<string>(ACCESS_TOKEN_KEY)) {
  void Promise.all([
    import('./stores/auth').then(({ useAuthStore }) =>
      useAuthStore().fetchProfile(),
    ),
    import('./service/resumeRepository').then(({ initRepository }) =>
      initRepository(),
    ),
  ]).catch(() => {
    // 拦截器已统一处理 401 跳转，此处无需额外处理
  })
}

app.mount('#app')
