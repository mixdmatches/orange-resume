import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import vueDevTools from 'vite-plugin-vue-devtools'
import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'
import Components from 'unplugin-vue-components/vite'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'
import MotionResolver from 'motion-v/resolver'
// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    vue(),
    vueDevTools(),
    Components({
      resolvers: [
        IconsResolver(),
        MotionResolver(),
        AntDesignVueResolver({ importStyle: false }),
      ],
    }),
    Icons({}),
  ],
  resolve: {
    alias: {
      '@': path.resolve('./src'),
    },
  },
  server: {
    host: '0.0.0.0',
    open: true,
    proxy: {
      // 将 /api 前缀的请求代理到 NestJS 后端，避免联调时跨域
      '/api': {
        // target: 'http://localhost:3000',
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api/, '/api'),
      },
    },
  },
})
