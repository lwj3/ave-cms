import request from './request'

// 获取 chain 全局一些配置
export function getChainConfig(): Promise<Array<any>> {
  return request({
    method: 'get',
    url: `/v1api/v2/settings/swapConfigs`
  })
}

export function getGlobalConfig(): Promise<{
  ave_app_marketrefresh_switch: string;
  ave_check_link: string;
  ave_nft_market_url: string;
  avedexsource: string;
  avedexsource_android_api_server: string;
  avedexsource_android_version: string;
  avedexsource_apidomain: string;
  avedexsource_apidomain_bakup: string;
  avedexsource_apidomain_v2: string;
  avedexsource_ios: string;
  avedexsource_ios_api_server: string;
  avedexsource_js_version: string;
  bot_swap_url: string;
  brc20_inscribe_url_v2: string;
  brc20_receive_url: string;
  brc20_swap_logo: string;
  brc20_swap_title: string;
  brc20_swap_url: string;
  brc20_swap_url_v2: string;
  brc20_transfer_url: string;
  brc20_transfer_url_v2: string;
  bridge_chains: string;
  bridge_logo: string;
  bridge_name: string;
  bridge_url: string;
  token_logo_url: string;
  inviter_url_v2: string;
  rebate_url_v2: string;
}> {
  return request({
    method: 'get',
    url: `/v1api/v2/settings/globalConfig`,
  })
}
