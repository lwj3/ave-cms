import request from './request'

export function getRank2(): Promise<{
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
  return request({
    method: 'get',
    url: '/campaign/v1/ranking/dog_rank',
  })
}
