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

// 将后台配置的 HTML 片段（含 <meta />、<link />、<script /> 等）注入到 <head>
// 通过 data-injected="site-config-meta" 标记本次注入的节点，便于活动/语言切换时统一清理。
// 使用 DOMParser 在 <head> 上下文中解析，避免 template 解析 meta/link 时的边界差异。
function applyMetaHtml(html?: string) {
  if (typeof document === 'undefined')
    return
  // 清理上一次注入
  const olds = document.head.querySelectorAll('[data-injected="site-config-meta"]')
  olds.forEach(n => n.parentNode?.removeChild(n))
  const raw = (html || '').trim()
  if (!raw) {
    console.log('[siteConfig] meta.html 为空，跳过注入')
    return
  }
  try {
    const doc = new DOMParser().parseFromString(
      `<!doctype html><html><head>${raw}</head><body></body></html>`,
      'text/html',
    )
    const nodes = Array.from(doc.head.children)
    if (!nodes.length) {
      console.warn('[siteConfig] meta.html 解析后无元素，原文：', raw)
      return
    }
    nodes.forEach((src) => {
      // 重新创建元素插入当前 document（跨 document 直接 appendChild 也可，但克隆更安全）
      const el = document.createElement(src.tagName)
      // 复制属性
      Array.from(src.attributes).forEach(a => el.setAttribute(a.name, a.value))
      // 复制内容（如 <title>xxx</title> / <script>...</script>）
      if (src.innerHTML)
        el.innerHTML = src.innerHTML
      el.setAttribute('data-injected', 'site-config-meta')
      document.head.appendChild(el)
    })
    console.log(`[siteConfig] 已注入 ${nodes.length} 个 head 节点`)
  }
  catch (e: any) {
    console.error('[siteConfig] meta.html 注入失败:', e?.message || e)
  }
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
        applyMetaHtml(this.config.meta?.html)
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
