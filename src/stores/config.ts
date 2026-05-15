import { defineStore } from 'pinia'
import { getSiteConfig } from '~/api/site'
import type { SiteConfig } from '~/api/site'

const DEFAULT_THEME = {
  primary: '#F49308',
  bg: '#111111',
  cardBg: '#111111',
  thirdColor: '#818e9d',
  borderColor: '#383e46',
  mainColor: '#FFFFFF',
}

function applyThemeVars(theme: SiteConfig['theme']) {
  const root = document.documentElement
  const t = { ...DEFAULT_THEME, ...(theme || {}) }
  root.style.setProperty('--primary-color', t.primary || DEFAULT_THEME.primary)
  // 卡片背景：优先 cardBg；未配置时回落到 bg（同页面背景）
  root.style.setProperty('--card-bg', t.cardBg || t.bg || DEFAULT_THEME.cardBg)
  root.style.setProperty('--bg-color', t.bg || DEFAULT_THEME.bg)
  root.style.setProperty('--third-color', t.thirdColor || DEFAULT_THEME.thirdColor)
  root.style.setProperty('--border-color', t.borderColor || DEFAULT_THEME.borderColor)
  root.style.setProperty('--main-color', t.mainColor || DEFAULT_THEME.mainColor)
}

function applySiteTitle(title?: string) {
  if (typeof document === 'undefined')
    return
  if (title && title.trim())
    document.title = title
}

// 从当前 URL 中读取活动 id（兼容 hash 路由）
// 支持 ?activity=xxx 出现在 search 或 hash 后（例如 /#/?activity=xxx）
export function readActivityFromUrl(): string {
  if (typeof window === 'undefined')
    return 'default'
  try {
    const search = new URLSearchParams(window.location.search)
    const a = search.get('activity')
    if (a)
      return a
    const hash = window.location.hash || ''
    const idx = hash.indexOf('?')
    if (idx >= 0) {
      const hp = new URLSearchParams(hash.slice(idx + 1))
      const b = hp.get('activity')
      if (b)
        return b
    }
  }
  catch (e) {}
  return 'default'
}

export const useSiteConfigStore = defineStore('siteConfig', {
  state: () => ({
    loaded: false,
    loading: false,
    error: '' as string,
    activity: 'default' as string,
    config: {} as SiteConfig,
  }),
  actions: {
    async load(lang: string, activity?: string) {
      if (this.loading)
        return
      this.loading = true
      this.error = ''
      const act = activity || readActivityFromUrl() || 'default'
      this.activity = act
      try {
        const data = await getSiteConfig(lang, act)
        this.config = data || {}
        applyThemeVars(this.config.theme)
        applySiteTitle(this.config.site?.title)
        this.loaded = true
      }
      catch (e: any) {
        this.error = e?.message || '加载配置失败'
        // 失败时也写入默认主题，避免 var(--xxx) 失效
        applyThemeVars({})
      }
      finally {
        this.loading = false
      }
    },
  },
})
