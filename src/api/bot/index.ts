import request from './request'


// 获取邀请码信息
export function getRefName(data:any) {
  return request({
    method: 'get',
    url: `/referral/getRefName`,
    params: {
      ...data
    }
  })
}
// "emailType":"register",
// "email":"xxx@xxx.com",
// "refCode":"123321", -> 邀请码
// "language":"cn"

// 根据邮箱发送验证码
export function sendEmailCode(data: any): Promise<any> {
  return request({
    method: 'post',
    url: `/user/sendEmailCode`,
    data: {
      emailType:'login',
      language:localStorage.language=='en'?'en':'cn',
      ...data
    }
  })
}
// "email":"xxx@xxx.com",
// "code": "123321", ->邮箱验证码
// "refCode":"123321" ->邀请码(可选)
// "source":"web" ->来源

// 使用邮箱验证码登录
export function loginByEmail(data: any): Promise<any> {
  return request({
    method: 'post',
    url: `/user/emailCodeLogin`,
    data: {
      source: 'web',
      ...data
    }
  })
}

// "idToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjMxYjh...", //response.credential
// "refCode": "google", //邀请码
// "source": "xxx" // 请求发起来源
export function google_login(data:any) {
  return request({
    method: 'post',
    url: `/user/googleLogin`,
    data:{
      "source":"web",
      ...data
    }
  })
}

export function email_login(data:any) {
  return request({
    method: 'post',
    url: `/user/emailLogin`,
    data:{
      "source":"web",
      ...data
    }
  })
}
export function email_register(data: any) {
  return request({
    method: 'post',
    url: `/user/registerEmailAccount`,
    data:{
      "source":"web",
      "language":"cn",
      ...data
    }
  })
}


export function bot_login(data: any): Promise<any>{
  // "tgUsername":"Jones_Dav",
  // "tgFirstName":"Dave 🦴",
  // "tgUid":"6097411603",
  // "loginAt":1725596168,
  // "signature":"0785f9064b393ff43c321b889c6df1f4a0ef25f1d1cbe295918c82ace25ddd1c",
  // "evmAddress":"0x57075905df9aa9f791554e03936e51e347d33a11"
  let newData = {
    // ...data,
    tgUsername: data?.username || '',
    tgFirstName: data?.firstName || '',
    tgUid: data?.tgUid || '',
    loginAt: Number(data?.loginAt || 0),
    signature: data?.signature || '',
    evmAddress: data?.evmAddress || ''
  }
  // delete newData.redirectUrl
  return request({
    method: 'post',
    url: `/user/login`,
    data: newData
  })
}

// 刷新 token
// type acc/ref
export function bot_refreshAccessToken(type='acc'): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  return request({
    method: 'get',
    url: `/user/refreshNewToken`,
    params: {
      type
    }
  })
}

// 获取用户钱包信息
export function bot_getWallets(chain: string) {
  return request({
    method: 'get',
    url: `/user/getWallets`,
    params: {
      chain
    }
  })
}

// 获取用户配置
export function bot_getUserConfig(chain: string) {
  return request({
    method: 'get',
    url: `/user/getUserConfig`,
    params: {
      chain
    }
  })
}



// getWalletsAllChain
export function bot_getWalletsAllChain(): Promise<Array<{
  tgUid: string;
  evmAddress: string;
  name: string;
  addresses: Array<{
    chain: string;
    address: string;
  }>;
}>> {
  return request({
    method: 'get',
    url: `/user/getWalletsAllChain`
  })
}

// 获取分佣信息
// /referral/getReferralInfo
export async function getReferralInfo(): Promise<{
  canWithdraw: boolean;
  vip: string;
  minWithdrawAmount: string;
  refCode: string;
  startTime: string;
  endTime: string;
  totalIncomeAmount: string;
  totalSwapAmount: string;
  swapAmount24H: string;
  swapInvitees24H: number;
  withdrawableList: Array<{
    chain: string;
    walletAddress: string;
    address: string;
    symbol: string;
    name: string;
    decimals: number;
    value: string;
    amount: string;
    price: string;
    canWithdraw: boolean;
    logoUrl: string;
  }>;
  totalWithdrawableAmount: string;
  invitees1: number;
  invitees2: number;
  invitees3: number;
  username: string;
}> {
//   return {
//     "canWithdraw": true, // 是否可提现
//     "vipLevel": 0, // Vip等级 0 普通 1 VIP
//     "minWithdrawAmount": "0.1", // 最小提现金额
//     "refCode": "google", // 邀请码
//     "startTime": "2024-10-25T07:56:40Z", //统计周期起始时间
//     "endTime": "2024-11-07T16:53:49.871303928Z", //统计周期结束时间
//     "totalIncomeAmount": "0.16688269710261601895142094706174", // 总收益额 单位$
//     "totalSwapAmount": "148.2531952458934142724", // 总交易额 单位$
//     "swapAmount24H": "5.579611560692186397", // 24小时交易额 单位$
//     "swapInvitees24H": 0, // 24小时交易的下级数量
//     "withdrawableList": [
//   {
//       "chain": "solana",
//       "walletAddress": "8UJG8bGKWzLaUjFhkbqA66nuhsq2H1Wwy2p3EkWtAnj8", // 提现钱包
//       "address": "sol",
//       "symbol": "SOL",
//       "name": "SOL",
//       "decimals": 9,
//       "logoUrl": "token_icon/solana/So11111111111111111111111111111111111111112.png",
//       "value": "651186", // 待提现数量 单位lamports
//       "amount": "0.15762744828123905733264", // 待提现金额 单位$
//       "price": "242.06209636146824", // token价格
//       "canWithdraw": true // 是否可提现
//   },
//         {
//             "chain": "bsc",
//             "walletAddress": "0xebe63567a6aba2e1b05e1872f71beaa329ebaf47", // 提现钱包
//             "address": "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
//             "symbol": "BNB",
//             "name": "BNB",
//             "decimals": 18,
//             "logoUrl": "token_icon/bsc/0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c.png",
//             "value": "30238026862894", // 待提现数量 单位lamports
//             "amount": "0.0181047540593202623529762044652", // 待提现金额 单位$
//             "price": "598.7412519147258", // token价格
//             "canWithdraw": false // 是否可提现
//         }
//     ],
//     "totalWithdrawableAmount": "0.16688255893236761126639269706174",  // 总的待提现金额 单位$
//     "invitees1": 3, //下级等级1的人数
//     "invitees2": 1, //下级等级2的人数
//     "invitees3": 2 //下级等级3的人数
// }
  return request({
    method: 'get',
    url: `/referral/getReferralInfo`
  })
}

// 获取被邀请人列表
export async function getInviteeList(data = {pageNo: 0, pageSize: 50}): Promise<Array<{
  level: number; // 等级
  guid: string; //
  bindRefTime: number; // 绑定时间
  username: string; // 用户名
}>> {
//   return [
//     {
//         "level": 1, //等级
//         "guid": "6074341763",
//         "bindRefTime": 1729910374, // 绑定时间
//         "username": "zh**tg" // 用户名
//     },
//     {
//         "level": 2,
//         "guid": "6876082173",
//         "bindRefTime": 1729846475,
//         "username": "jg**ds"
//     },
//     {
//         "level": 1,
//         "guid": "6097411603",
//         "bindRefTime": 1729846475,
//         "username": "Jo**av"
//     },
//     {
//         "level": 1,
//         "guid": "6006728920",
//         "bindRefTime": 1729846475,
//         "username": "Tina***bers"
//     }
// ]
  return request({
    method: 'get',
    url: `/referral/getInviteeList`,
    params: data
  })
}

// 获取分佣领取记录列表
//  /referral/getWithdrawRecordList

export async function getWithdrawRecordList(): Promise<Array<{
  batchId: string; // 批ID
  createTime: string; // 时间
  status: 'finished' | 'inprogress';  // 状态 inprogress 进行中  finished 已完成
  list: Array<{
    id: number;
    createTime: string;
    status: 'generated' | 'error' | 'confirmed' | 'pending' | 'approved' | 'rejected' | 'timeout_error'; // generated 提取中 error 失败 confirmed 已完成 pending 审核中 approved 审核通过,提取中 rejected 审核失败 timeout_error 超时
    guid: string;
    batchId: string;
    chain: string;
    withdrawAddress: string;
    tokenAddress: string;
    tokenSymbol: string;
    tokenDecimals: number;
    tokenLogoUrl: string; //
    withdrawValue: string; // 提现数量 单位lamports
    txHash: string;
    errorLog: string;  // 错误原因
  }>;
}>> {
  // return [
  //   {
  //       "batchId": "129701", // 批ID
  //       "createTime": "2024-11-15T06:40:41.922973Z", // 时间
  //       "status": "finished", // 状态 inprogress 进行中  finished 已完成
  //       "list": [
  //           {
  //               "id": 139,
  //               "createTime": "2024-11-15T06:40:41.922973Z",
  //               "status": "error",  // generated 提取中 error 失败 confirmed 已完成 pending 审核中 approved 审核通过,提取中 rejected 审核失败 timeout_error 超时
  //               "guid": "5592975131",
  //               "batchId": "129701",
  //               "chain": "eth",
  //               "withdrawAddress": "0xebe63567a6aba2e1b05e1872f71beaa329ebaf47",
  //               "tokenAddress": "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  //               "tokenSymbol": "ETH",
  //               "tokenDecimals": 18,
  //               "tokenLogoUrl": "token_icon/eth/0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2.png",
  //               "withdrawValue": "34351451407878", // 提现数量 单位lamports
  //               "txHash": "",  // 交易hash
  //               "errorLog": "amount less than or equal to transaction fee"  // 错误原因
  //           },
  //           {
  //               "id": 138,
  //               "createTime": "2024-11-15T06:40:41.922973Z",
  //               "status": "error",
  //               "guid": "5592975131",
  //               "batchId": "129701",
  //               "chain": "solana",
  //               "withdrawAddress": "8UJG8bGKWzLaUjFhkbqA66nuhsq2H1Wwy2p3EkWtAnj8",
  //               "tokenAddress": "sol",
  //               "tokenSymbol": "SOL",
  //               "tokenDecimals": 9,
  //               "tokenLogoUrl": "token_icon/solana/So11111111111111111111111111111111111111112.png",
  //               "withdrawValue": "650156",
  //               "txHash": "",
  //               "errorLog": "amount less than or equal to transaction fee"
  //           }
  //       ]
  //   },
  //   {
  //     "batchId": "129701", // 批ID
  //     "createTime": "2024-11-15T06:40:41.922973Z", // 时间
  //     "status": "finished", // 状态 inprogress 进行中  finished 已完成
  //     "list": [
  //         {
  //             "id": 139,
  //             "createTime": "2024-11-15T06:40:41.922973Z",
  //             "status": "error",  // generated 提取中 error 失败 confirmed 已完成 pending 审核中 approved 审核通过,提取中 rejected 审核失败 timeout_error 超时
  //             "guid": "5592975131",
  //             "batchId": "129701",
  //             "chain": "eth",
  //             "withdrawAddress": "0xebe63567a6aba2e1b05e1872f71beaa329ebaf47",
  //             "tokenAddress": "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  //             "tokenSymbol": "ETH",
  //             "tokenDecimals": 18,
  //             "tokenLogoUrl": "token_icon/eth/0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2.png",
  //             "withdrawValue": "34351451407878", // 提现数量 单位lamports
  //             "txHash": "",  // 交易hash
  //             "errorLog": "amount less than or equal to transaction fee"  // 错误原因
  //         },
  //         {
  //             "id": 138,
  //             "createTime": "2024-11-15T06:40:41.922973Z",
  //             "status": "error",
  //             "guid": "5592975131",
  //             "batchId": "129701",
  //             "chain": "solana",
  //             "withdrawAddress": "8UJG8bGKWzLaUjFhkbqA66nuhsq2H1Wwy2p3EkWtAnj8",
  //             "tokenAddress": "sol",
  //             "tokenSymbol": "SOL",
  //             "tokenDecimals": 9,
  //             "tokenLogoUrl": "token_icon/solana/So11111111111111111111111111111111111111112.png",
  //             "withdrawValue": "650156",
  //             "txHash": "",
  //             "errorLog": "amount less than or equal to transaction fee"
  //         }
  //     ]
  // }
  //     ]
  return request({
    method: 'get',
    url: `/referral/getWithdrawRecordList`,
  })
}


// 一键领取分佣
// 错误
// No more than one claims is allowed per day, please try again the next day  每天最多提现1次, 请次日再试
// There are already orders being withdrawn 已有提现中的订单
// No items found for withdrawal 未找到可提现的项目
// withdraw wallet insufficient funds, please contact the administrator 提现钱包余额不足, 请联系管理员
// amount less than or equal to transaction fee 金额小于或等于交易费
export function createWithdrawIncomeOrder() {
  return request({
    method: 'post',
    url: `/referral/createWithdrawIncomeOrder`,
  })
}
