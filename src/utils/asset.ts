// 配置中心后端基础地址：
// - 开发：留空走 vite proxy（/api、/uploads 转到 dev server proxy）
// - 生产：必须显式填写后端绝对域名（前端为静态站点，无反代时不能用相对路径）
export const CONFIG_API_BASE = (import.meta.env.VITE_CONFIG_API || '').replace(/\/$/, '')

// 把上传接口返回的相对路径（如 /uploads/xxx.jpg）解析为可访问的绝对 URL
// 已是绝对/协议相对/data: 的链接保持原样
export function resolveAssetUrl(url?: string): string {
  if (!url)
    return ''
  if (/^(https?:)?\/\//i.test(url) || /^data:/i.test(url) || /^blob:/i.test(url))
    return url
  if (!CONFIG_API_BASE)
    return url
  if (url.startsWith('/'))
    return CONFIG_API_BASE + url
  return `${CONFIG_API_BASE}/${url}`
}
