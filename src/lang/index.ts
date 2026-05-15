import { createI18n } from 'vue-i18n'
import { getLocale } from '../utils/utils'
import enLocale from './en'
import zhLocale from './zh-cn'

// 优先从 URL 读 lang（兼容 hash 路由 #/?lang=zh-cn）→ localStorage → 浏览器语言
function detectInitialLang(): string {
  if (typeof window !== 'undefined') {
    try {
      let lang = ''
      const search = new URLSearchParams(window.location.search)
      lang = search.get('lang') || search.get('language') || ''
      if (!lang) {
        const hash = window.location.hash || ''
        const idx = hash.indexOf('?')
        if (idx >= 0) {
          const hp = new URLSearchParams(hash.slice(idx + 1))
          lang = hp.get('lang') || hp.get('language') || ''
        }
      }
      if (lang) {
        const norm = (lang === 'cn' || lang === 'zh-tw') ? 'zh-cn' : lang
        // 同步写入 localStorage，保证后续读取一致
        try {
          localStorage.language = norm
        }
        catch (e) {}
        return norm
      }
    }
    catch (e) {}
  }
  return localStorage.language || getLocale()
}

const language = detectInitialLang()

const i18n = createI18n({
  locale: language,
  fallbackLocale: 'en',
  messages: {
    'en': enLocale,
    'zh-cn': zhLocale,
  },
})
export default i18n
