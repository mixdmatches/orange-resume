import { defineStore } from 'pinia'
import { theme } from 'ant-design-vue'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

type ThemeType = 'light' | 'dark' | 'system'

export const useThemeStore = defineStore(
  'theme',
  () => {
    // 当前主题
    const currentTheme = ref<ThemeType>('light')

    // 检测系统默认主题
    const prefersLightQuery = window.matchMedia('(prefers-color-scheme: light)')
    const systemPrefersLight = ref(prefersLightQuery.matches)

    // 计算实际应用的主题（考虑系统设置）
    const activeTheme = computed<ThemeType>(() => {
      if (currentTheme.value === 'system') {
        return systemPrefersLight.value ? 'light' : 'dark'
      }
      return currentTheme.value
    })

    // 计算主题配置（根据实际应用的主题）
    // 通过 AntD ConfigProvider 的 token 映射，让 AntD 组件跟随全局 design token
    // 主操作色用墨黑（暗色反转为纸白），品牌橘只做强调
    const themeConfig = computed(() => {
      const isDark = activeTheme.value === 'dark'
      return {
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: isDark ? '#f5f5f2' : '#101010',
          colorTextLightSolid: isDark ? '#0a0a0a' : '#ffffff',
          colorLink: isDark ? '#f5f5f2' : '#101010',
          colorLinkHover: isDark ? '#ffffff' : '#3d3d39',
          colorSuccess: isDark ? '#34d399' : '#16924a',
          colorWarning: isDark ? '#fbbf24' : '#b45309',
          colorError: isDark ? '#f87171' : '#dc2626',
          colorInfo: isDark ? '#f5f5f2' : '#101010',
          colorBgLayout: isDark ? '#0a0a0a' : '#f6f6f3',
          colorBgContainer: isDark ? '#121212' : '#ffffff',
          colorBorder: isDark ? '#2a2a29' : '#e4e4de',
          colorBorderSecondary: isDark ? '#222221' : '#eeeeea',
          colorText: isDark ? '#f5f5f2' : '#101010',
          colorTextSecondary: isDark ? '#a3a39c' : '#5c5c57',
          colorTextTertiary: isDark ? '#6e6e68' : '#8a8a83',
          borderRadius: 10,
          fontSize: 14,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'HarmonyOS Sans SC', 'MiSans', 'Microsoft YaHei', sans-serif",
        },
        components: {
          Button: {
            controlHeight: 36,
            paddingInline: 18,
            fontWeight: 500,
            primaryShadow: 'none',
            defaultShadow: 'none',
          },
          Input: {
            controlHeight: 40,
            borderRadius: 10,
          },
          Select: {
            controlHeight: 40,
          },
          Card: {
            borderRadiusLG: 14,
          },
          Modal: {
            borderRadiusLG: 16,
          },
          Drawer: {
            borderRadiusLG: 16,
          },
          Tabs: {
            inkBarColor: '#FF5A1F',
            itemSelectedColor: isDark ? '#f5f5f2' : '#101010',
          },
        },
      }
    })

    // 处理系统主题变化
    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      systemPrefersLight.value = event.matches
    }

    // 更新文档主题属性
    const updateDocumentTheme = (theme: ThemeType) => {
      window.document.documentElement.setAttribute('data-theme', theme)
    }

    // 切换主题方法
    const switchTheme = (newTheme: ThemeType) => {
      currentTheme.value = newTheme
    }

    // 监听系统主题变化
    watch(
      () => systemPrefersLight.value,
      newValue => {
        if (currentTheme.value === 'system') {
          updateDocumentTheme(newValue ? 'light' : 'dark')
        }
      },
    )

    // 监听当前主题设置变化
    watch(
      () => currentTheme.value,
      newValue => {
        if (newValue === 'system') {
          updateDocumentTheme(systemPrefersLight.value ? 'light' : 'dark')
        } else {
          updateDocumentTheme(newValue)
        }
      },
      { immediate: true },
    ) // 立即执行一次以设置初始主题

    onMounted(() => {
      prefersLightQuery.addEventListener('change', handleSystemThemeChange)
    })
    onUnmounted(() => {
      prefersLightQuery.removeEventListener('change', handleSystemThemeChange)
    })

    return {
      currentTheme,
      themeConfig,
      activeTheme,
      switchTheme,
    }
  },
  {
    persist: true,
  },
)
