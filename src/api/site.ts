import axios from 'axios'
import { CONFIG_API_BASE } from '~/utils/asset'

// 公开站点配置实例：
// - 开发：baseURL = '/'，走 vite proxy 转发到后端
// - 生产：baseURL = VITE_CONFIG_API（后端绝对域名）
const siteService = axios.create({
  baseURL: CONFIG_API_BASE || '/',
  timeout: 30000,
})

siteService.interceptors.response.use(
  (response) => {
    const data = response.data
    if (data?.status === 1)
      return data?.data
    return Promise.reject(new Error(data?.msg || 'error'))
  },
  (error) => {
    return Promise.reject(new Error(error?.response?.data?.msg || error?.message || 'error'))
  },
)

export interface SiteConfig {
  site?: {
    title?: string
  }
  share?: {
    text?: string
  }
  theme?: {
    primary?: string
    bg?: string
    cardBg?: string
    thirdColor?: string
    borderColor?: string
    mainColor?: string
  }
  banner?: {
    image?: string
  }
  ranking?: {
    source?: { url: string; method?: string; params?: any; picker?: string }
  }
  cta?: {
    join?: { token: string; chain: string; name?: string; fallback?: string }
  }
  modules?: {
    list?: ModuleItem[]
    [k: string]: any
  }
}

// 动态模块项：
// - rich：标题 + 可选 badge + 富文本
// - ranking：实时排行模块（内容由前端接口插件渲染，只读标题）
// - contact：联系我们模块（links 为 Key/Value 表达社交链接）
export interface ModuleI18n {
  title?: string
  content_html?: string
  // 仅 type=rich 使用：badge 会随语言变化
  badge?: string
}
export interface ModuleItem {
  id: string
  type: 'rich' | 'ranking' | 'contact'
  links?: Record<string, string>
  // 仅 type=ranking 使用：实时排行接口地址
  api_url?: string
  // 仅 type=ranking 使用：最大显示条数（0 / 未设置 = 不限制）
  max_count?: number
  i18n?: Record<string, ModuleI18n>
  [k: string]: any
}

export function getSiteConfig(lang: string, activity?: string): Promise<SiteConfig> {
  return siteService.get('/api/config', { params: { lang, activity: activity || 'default' } })
}

export default siteService
