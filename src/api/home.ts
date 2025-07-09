import request from './request'

// get server time
export function getServerTime(): Promise<{server_time: number}> {
  return request({
    method: 'get',
    url: '/v1api/v2/settings/serverTime'
  })
}

// https://0ftrfsdb.xyz/tx_campaign/ranking

export function getRank(): Promise<{
  start_time: string;
  end_time: string;
  results: Array<{
    creator_address: string;
    total_tx_volume: string;
    first_tx_time: string;
    logo_url: string;
    chain: string;
    symbol: string;
  }>
}> {
  // return Promise.resolve({
  //   "end_time": "2025-03-18T07:44:27.67110463Z",
  //   "results": [
  //     {
  //       "creator_address": "0x77622b2e306d9b30f9f18dcc45c24c028d29ffe5",
  //       "first_tx_time": "2025-03-16T16:26:40Z",
  //       "logo_url": "",
  //       "total_tx_volume": "136792.96111306114"
  //     },
  //     {
  //       "creator_address": "0x5fd74a4fdfa8fe927c9f278670575136e4af71ab",
  //       "first_tx_time": "2025-03-17T01:08:37.081169Z",
  //       "logo_url": "token_icon_request/67d57b6c57695c2b02139328_1742044012.png",
  //       "total_tx_volume": "105717.2670710187789"
  //     },
  //     {
  //       "creator_address": "0x766f935be3fd5b651df1fce0f4fe9208fb21d0a8",
  //       "first_tx_time": "2025-03-17T07:19:43.466406Z",
  //       "logo_url": "",
  //       "total_tx_volume": "97290.646142077873195"
  //     },
  //     {
  //       "creator_address": "0x04db36559d0c2d4000b6177588bc91774c5b1ccf",
  //       "first_tx_time": "2025-03-16T18:17:39.608687Z",
  //       "logo_url": "token_icon_request/67d7ed5de007c460cfe1bc21_1742204253.png",
  //       "total_tx_volume": "96727.6268543759083"
  //     },
  //     {
  //       "creator_address": "0x0c808d2909c0c8716b7f9c3fbc2c3ee61596f979",
  //       "first_tx_time": "2025-03-17T00:49:29.224796Z",
  //       "logo_url": "token_icon_request/67d7ed5de007c460cfe1bc21_1742204253.png",
  //       "total_tx_volume": "80365.480735689414673034"
  //     },
  //     {
  //       "creator_address": "0xbf6d40da32c5e2dbf602d7c1619ede2dab3e60b2",
  //       "first_tx_time": "2025-03-16T16:24:07Z",
  //       "logo_url": "token_icon_request/67d7ed5de007c460cfe1bc21_1742204253.png",
  //       "total_tx_volume": "76052.95812653848"
  //     },
  //     {
  //       "creator_address": "0x4b33f9e3b487df98ad80395cd000f627e10fdb64",
  //       "first_tx_time": "2025-03-16T16:06:07Z",
  //       "logo_url": "",
  //       "total_tx_volume": "73075.1768514314"
  //     },
  //     {
  //       "creator_address": "0x789c2a4e2316958a1a7647157d12c0e1d1871d3b",
  //       "first_tx_time": "2025-03-17T03:06:38.796666Z",
  //       "logo_url": "token_icon_request/67cba33f831b6415f5d3d88f_1741398847.png",
  //       "total_tx_volume": "69000.8652365965835"
  //     },
  //     {
  //       "creator_address": "0xe5b29662cbd95fefd4ae0cfc490afbd8dc9ce650",
  //       "first_tx_time": "2025-03-16T16:09:22Z",
  //       "logo_url": "",
  //       "total_tx_volume": "65065.793017816715"
  //     },
  //     {
  //       "creator_address": "0x02eee23f0fd5a7f2f2ff4af66b54c58840f94126",
  //       "first_tx_time": "2025-03-17T04:55:27Z",
  //       "logo_url": "token_icon/bsc/0x7d814b9ed370ec0a502edc3267393bf62d891b62.png",
  //       "total_tx_volume": "64379.22573324757"
  //     }
  //   ],
  //   "start_time": "2025-03-16T16:00:00Z"
  // })
  return request({
    method: 'get',
    url: '/campaign/v1/ranking'
  })
}

export function getRank2({user_address='',guid=''}): Promise<{
  start_time: string;
  end_time: string;
  self: {
    creator_address: string;
    total_tx_volume?: string;
    first_tx_time: string;
    total_tx_count?: string;
    logo_url: string;
    chain: string;
    symbol: string;
  }|null;
  results: Array<{
    index?: number;
    creator_address: string;
    total_tx_volume?: string;
    first_tx_time: string;
    total_tx_count?: string;
    logo_url: string;
    chain: string;
    symbol: string;
  }>
}> {
  // return Promise.resolve({
  //   "end_time": "2025-03-18T07:44:27.67110463Z",
  //   "results": [
  //     {
  //       "creator_address": "0x77622b2e306d9b30f9f18dcc45c24c028d29ffe5",
  //       "first_tx_time": "2025-03-16T16:26:40Z",
  //       "logo_url": "",
  //       "total_tx_volume": "136792.96111306114"
  //     },
  //     {
  //       "creator_address": "0x5fd74a4fdfa8fe927c9f278670575136e4af71ab",
  //       "first_tx_time": "2025-03-17T01:08:37.081169Z",
  //       "logo_url": "token_icon_request/67d57b6c57695c2b02139328_1742044012.png",
  //       "total_tx_volume": "105717.2670710187789"
  //     },
  //     {
  //       "creator_address": "0x766f935be3fd5b651df1fce0f4fe9208fb21d0a8",
  //       "first_tx_time": "2025-03-17T07:19:43.466406Z",
  //       "logo_url": "",
  //       "total_tx_volume": "97290.646142077873195"
  //     },
  //     {
  //       "creator_address": "0x04db36559d0c2d4000b6177588bc91774c5b1ccf",
  //       "first_tx_time": "2025-03-16T18:17:39.608687Z",
  //       "logo_url": "token_icon_request/67d7ed5de007c460cfe1bc21_1742204253.png",
  //       "total_tx_volume": "96727.6268543759083"
  //     },
  //     {
  //       "creator_address": "0x0c808d2909c0c8716b7f9c3fbc2c3ee61596f979",
  //       "first_tx_time": "2025-03-17T00:49:29.224796Z",
  //       "logo_url": "token_icon_request/67d7ed5de007c460cfe1bc21_1742204253.png",
  //       "total_tx_volume": "80365.480735689414673034"
  //     },
  //     {
  //       "creator_address": "0xbf6d40da32c5e2dbf602d7c1619ede2dab3e60b2",
  //       "first_tx_time": "2025-03-16T16:24:07Z",
  //       "logo_url": "token_icon_request/67d7ed5de007c460cfe1bc21_1742204253.png",
  //       "total_tx_volume": "76052.95812653848"
  //     },
  //     {
  //       "creator_address": "0x4b33f9e3b487df98ad80395cd000f627e10fdb64",
  //       "first_tx_time": "2025-03-16T16:06:07Z",
  //       "logo_url": "",
  //       "total_tx_volume": "73075.1768514314"
  //     },
  //     {
  //       "creator_address": "0x789c2a4e2316958a1a7647157d12c0e1d1871d3b",
  //       "first_tx_time": "2025-03-17T03:06:38.796666Z",
  //       "logo_url": "token_icon_request/67cba33f831b6415f5d3d88f_1741398847.png",
  //       "total_tx_volume": "69000.8652365965835"
  //     },
  //     {
  //       "creator_address": "0xe5b29662cbd95fefd4ae0cfc490afbd8dc9ce650",
  //       "first_tx_time": "2025-03-16T16:09:22Z",
  //       "logo_url": "",
  //       "total_tx_volume": "65065.793017816715"
  //     },
  //     {
  //       "creator_address": "0x02eee23f0fd5a7f2f2ff4af66b54c58840f94126",
  //       "first_tx_time": "2025-03-17T04:55:27Z",
  //       "logo_url": "token_icon/bsc/0x7d814b9ed370ec0a502edc3267393bf62d891b62.png",
  //       "total_tx_volume": "64379.22573324757"
  //     }
  //   ],
  //   "start_time": "2025-03-16T16:00:00Z"
  // })
  return request({
    method: 'get',
    url: '/campaign/v1/ranking/fourmeme',
    params: {
      user_address,
      guid
    }
  })
}

