import request from './request'
import siteService from './site'
import { readActivityFromUrl } from '~/stores/config'

// activity 优先使用调用方显式传入；未传则从 URL 解析（兜底 'default'）
export function getRank2(activity?: string): Promise<{
  start_time: string
  end_time: string
  self: {
    creator_address: string
    total_tx_volume?: string
    first_tx_time: string
    total_tx_count?: string
    logo_url: string
    chain: string
    symbol: string
  } | null
  results: Array<{
    index?: number
    creator_address: string
    total_tx_volume?: string
    first_tx_time: string
    total_tx_count?: string
    logo_url: string
    chain: string
    symbol: string
  }>
}> {
  // 走后端代理接口，由后端读取 ranking.source 配置转发
  const act = activity || readActivityFromUrl()
  return siteService.get('/api/ranking', { params: { activity: act } })
}

// 保留导出原始 axios 实例（如有其他代码调用）
export { request }
