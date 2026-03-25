<template>
  <div class="home-container">
    <div class="relative">
      <img v-if="locale === 'zh-cn'" class="w-100%" src="../assets/images/v8/top-cn.webp" alt="" srcset=""
        style="z-index: 998;">
      <img v-else class="w-100%" src="../assets/images/v8/top-en.webp" alt="" srcset="" style="z-index: 998;">
      <div class="pl-20px pr-20px mt--115px"
        style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
        <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t1-cn.svg" alt=""
          srcset="">
        <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t1-en.svg" alt="" srcset="">
      </div>
    </div>
    <!-- 奖励分配 -->
    <div class="mt-30px pl-20px pr-20px relative"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);overflow: hidden;">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t2-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t2-en.svg" alt="" srcset="">
    </div>

    <div class="mt-40px pl-20px pr-20px"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <div class="w-part part3" :class="!isMobile ? 'pt-61.33px!' : ''">
        <div class="t lh-none w-100%">
          <img v-if="locale === 'zh-cn'" style="width: calc(137% / 335 * 100);height: auto;"
            src="../assets/images/v8/t3-cn.svg" alt="" srcset="">
          <img v-else style="width: calc(179% / 335 * 100);height: auto;" src="../assets/images/v8/t3-en.svg" alt=""
            srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <template v-if="rankList?.results?.length > 0">
            <div class="box-border flex flex-col items-center w-100%">
              <table v-if="(rankList?.results?.slice?.(0) || [])?.length > 0" class="rank-list w-100%">
                <thead class="text-12px font-400"
                  :class="{ 'important-text-10px': locale === 'en', 'text-16px!': !isMobile }">
                  <tr>
                    <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('ranking') }}</th>
                    <th :class="{ 'text-16px! h-40px!': !isMobile }" style="text-align: right;">{{ $t('walletAddress') }}
                    </th>
                    <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('totalVolume') }}</th>
                  </tr>
                </thead>
                <tbody :class="[!isMobile ? 'max-h-640px!' : 'max-h-480px!']">
                  <tr v-for="(item, index) in (rankList?.results?.slice?.(0) || [])" :key="index"
                    :class="[!isMobile ? 'text-17.333px! h-64px!' : 'h-48px! text-13px!']">
                    <td>
                      <div class="index" :class="{ 'h-24px! w-24px!': !isMobile }"
                        :style="{ fontSize: getFontSize(isMobile, index + 1) }">
                        {{ index + 1 }}
                      </div>
                    </td>
                    <!-- class="min-w-125px" -->
                    <td>
                      <div class="flex items-center" style="text-align: right;">
                        <!-- <img class="h-32px w-32px rounded-50% border-1px border-color-#CFCFDB mr-7px"
                          :class="{'h-42.67px w-42.67px mr-9.333px':!isMobile}"
                          :src="formatIcon(item?.logo_url || '', item?.chain, item?.symbol)" alt="" srcset=""> -->
                        <span class="inline-block w-100%">{{ handleWalletAddress(item?.creator_address || '') }}</span>
                      </div>
                    </td>
                    <td class="font-500">
                      <span v-if="isShowVolume">{{ formatNumber2(item?.total_tx_volume || 0, 0, 4, 1000) }}U</span>
                      <img v-else class="h-18px" src="../assets/images/x-d.svg" alt="" srcset="">
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
        </div>
      </div>
    </div>
    <!-- 参赛方式 -->
    <!-- <div class="mt-30px pl-20px pr-20px relative" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);overflow: hidden;">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t3-cn.svg" alt=""
            srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t3-en.svg" alt="" srcset="">
    </div> -->
    <!-- 参赛规则 -->
    <!-- <div class="mt-30px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);" @click="openBrowser('https://docs.google.com/forms/d/e/1FAIpQLSfvaMRERorBfpq4MPO_q4js6e5qo-MrgPDK4Y4oqxxlXPn7nw/viewform?usp=publish-editor')">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t4-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t4-en.svg" alt="" srcset="">
    </div> -->
    <!-- 排名规则 -->
    <div class="mt-30px pl-20px pr-20px"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t5-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t5-en.svg" alt="" srcset="">
    </div>
    <!-- <div class="mt-30px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t6-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t6-en.svg" alt="" srcset="">
    </div> -->
    <!-- 注意事项 -->
    <div class="mt-30px pl-20px pr-20px"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t7-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t7-en.svg" alt="" srcset="">
    </div>
    <!-- 联系我们 -->
    <div class="mt-30px pl-20px pr-20px relative"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v8/t8-cn.svg" alt=""
        srcset="" />
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t8-en.svg" alt="" srcset="">
      <div
        style="position: absolute;width: 100%;height: calc(90.5% * 100 / 154.5);padding: 0 calc(41% / 375 * 100) 0 calc(40% / 375 * 100); bottom: 0px;left: 0px; display: flex; gap: calc(14.5% * 100 / 90.5);"
        class="flex flex-col">
        <!-- <div class='w-100%' style="height: calc(35% * 100 / 198)">
          <span class="inline-block h-100%" style="cursor: pointer;  width: calc(35% * 100 / 294); margin-right: calc(9% * 100 / 294); " />
          <span @click="openBrowser('https://x.com/XPINNetwork')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(99% * 100 / 294); margin-right: calc(9% * 100 / 294);" />
          <span @click="openBrowser('https://t.me/xpinchannel')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(141% * 100 / 294);" />
        </div> -->
        <div class='w-100%' style="height: calc(35% * 100 / 90.5);">
          <span class="inline-block h-100%"
            style="cursor: pointer;  width: calc(35% * 100 / 293); margin-right: calc(9% * 100 / 293);" />
          <span @click="openBrowser(locale === 'zh-cn' ? 'https://x.com/aveai_info' : 'https://x.com/AveaiGlobal?s=20')"
            class="inline-block h-100%"
            style="cursor: pointer;  width: calc(99% * 100 / 293); margin-right: calc(9% * 100 / 293);" />
          <span @click="openBrowser('https://t.me/+XO3EZu8UnSczMmQ1')" class="inline-block h-100%"
            style="cursor: pointer;  width: calc(140% * 100 / 293);" />
        </div>
        <!-- <div class='w-100%' style="height: calc(35% * 100 / 90.5);">
          <span class="inline-block h-100%" style="cursor: pointer;  width: calc(35% * 100 / 293); margin-right: calc(9% * 100 / 293);" />
          <span @click="openBrowser('https://x.com/Webkey_1')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(99% * 100 / 293); margin-right: calc(9% * 100 / 293);" />
          <span @click="openBrowser('https://t.me/webkey_house')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(130% * 100 / 293);" />
        </div> -->
      </div>
    </div>
    <div class='mt-21px  pt-22px pb-21.33px' :class="locale === 'zh-cn' ? 'pl-68.82px pr-68.82px' : 'pl-42px pr-41.92px'"
      style="background-color: #fff;"
      :style="[{ paddingLeft: locale === 'zh-cn' ? 'calc(68.82% / 375 * 100)' : 'calc(42% / 375 * 100)' }, { paddingRight: locale === 'zh-cn' ? 'calc(68.82% / 375 * 100)' : 'calc(42% / 375 * 100)' }]">
      <img v-if="locale === 'zh-cn'" src="../assets/images/v8/footer-cn.svg" alt="" style="width: 100%;height: auto;">
      <img v-else src="../assets/images/v8/footer-en.svg" alt="" style="width: 100%;height: auto;">
    </div>
  </div>

  <div class="footer-box2">
    <div class="flex justify-end px-20px">
      <div class="w-40px h-40px flex items-center justify-center rounded-50% cursor-pointer" @click="show = true">
        <!-- <van-icon name="share-o" class="inline-block"></van-icon> -->
        <img src="../assets/images/v8/share.svg" alt="" class="inline-block">
      </div>
    </div>
    <div class="h-72px"></div>
  </div>
  <template v-if="isShowJoinBtn">
    <div class="footer-box flex justify-center">
      <van-button @click.stop="_join" color="linear-gradient(90deg, #005AFF -2.42%, #6A9EFF 95.38%)" block size="large"
        style="color:#fff;font-weight: 600;max-width: 500px;">{{ $t('joinNow') }}</van-button>
    </div>
    <div class="h-72px"></div>
  </template>
  <van-popup v-model:show="show" position="bottom" class="!bg-transparent" round>
    <div class="bg-#FCFEFF! px-25px pt-44px pb-40px max-w-500px mx-auto">
      <div class="font-semibold text-16px leading-[100%] color-#2A2A2A mb-20px text-center">{{ $t('shareMsg') }}</div>
      <!-- <img v-if="locale === 'zh-cn'" src="../assets/images/v8/share-cn.webp" alt="" style="width: 100%;height: auto;" class="mb-24px">
      <img v-else src="../assets/images/v8/share-en.webp" alt="" style="width: 100%;height: auto;" class="mb-24px"> -->
      <van-button @click.stop="shareMsg" color="linear-gradient(90deg, #005AFF -2.42%, #6A9EFF 95.38%)
" block size="normal" class="mb-16px!" style="color:#fff;font-weight: 600;max-width: 500px;">{{ $t('CopyLink')
        }}</van-button>
      <van-button @click.stop="show = false" color="#F6F6F8" block size="normal"
        style="color:#353535;font-weight: 600;max-width: 500px;">{{ $t('cancel') }}</van-button>
    </div>
  </van-popup>
</template>

<script setup lang='ts'>

import { showToast } from 'vant'
import { useValidateStore, useBotStore } from '~/stores'
import { getRank2, bot_getWalletsAllChain, getMyRankApi } from '~/api'
import { formatDefaultIcon, formatNumber2, openBrowser, clipboardWrite, callIos } from '~/utils/utils'
import { useI18n } from 'vue-i18n'
import CallApp from 'callapp-lib'

type WebviewWindow = {
  bot_wallet?: {
    access_token?: string;
    refresh_token?: string;
    tgUid?: string;
    walletName?: string;
    wallet?: string;
    chain?: string;
    openHomeRankingPage?: () => void
  },
  main?: any
}
let { locale, t } = useI18n()

// 开始时间：2025-3-22 0:00（UTC+8）
// 结束时间：2025-3-31 23:59（UTC+8)
const show = ref(false)
let d0 = new Date('2025-03-22T00:00:00+08:00').getTime()
let d1 = new Date('2025-03-31T23:59:59+08:00').getTime()
let data = ref(0 as any)
let data2 = ref(0 as any)
let loading = ref(false)
const id = ref('' as any)
const self = ref('' as any)
const myAddress = ref('' as any)
const user_address = ref('' as any)
let time = computed(() => {
  let now = Date.now()
  if (now <= d0) {
    return d0 - now
  } else if (now <= d1) {
    return d1 - now
  } else {
    return 0
  }
})


let timer: ReturnType<typeof setInterval> | null = null

let isShowVolume = ref(true)

function countDownFinish() {
  if (Date.now() < d1 + 1000) {
    useValidateStore().routeKey++
  }
}
function getMyRank() {
  let address: any = ''
  let tgUid: any = ''
  let queryString = location.search
  let params = new URLSearchParams(queryString)
  address = (params.get('wallet') || params.get('address')) as string
  tgUid = (params.get('tgUid')) as string
  if ((window as WebviewWindow)?.bot_wallet?.wallet) {
    address = (window as WebviewWindow)?.bot_wallet?.wallet
  }
  if ((window as WebviewWindow)?.bot_wallet?.tgUid) {
    tgUid = (window as WebviewWindow)?.bot_wallet?.tgUid
  }
  id.value = tgUid
  user_address.value = address
  if (!(address || tgUid)) return
  loading.value = true
  getMyRankApi({ user_address: address || '', guid: tgUid || '' }).then(res => {
    const selfAddress = res?.self?.creator_address
    // const selfAddress =  rankList.value?.self?.creator_address
    data.value = formatNumber2(res?.self?.total_tx_volume || 0, 1, 4, 1000)
    console.log('getMyRankApi', data.value, selfAddress)
    // console.log(rankList.value)
    const result = rankList.value.results.filter((item, index) => {
      item.index = index + 1
      return item.creator_address === selfAddress
    })[0]
    if (result) {
      data2.value = result.index
    }
    myAddress.value = selfAddress || ''
    self.value = JSON.stringify(res?.self) || ''
  }).catch(e => {
    myAddress.value = '接口请求失败-----' + e
  }).finally(() => {
    loading.value = false
  })
}
function getFontSize(isMobile: any, index: number) {
  if (isMobile) {
    return (index >= 100 ? 10 / 37.5 : 12 / 37.5) + 'rem'
  } else {
    return (index >= 100 ? 14 / 37.5 : 16 / 37.5) + 'rem'
  }
}

function shareMsg() {
  const text = locale.value === 'zh-cn' ? `
[ 活动名称 ]
Ave 2026 Q1 合约之王争霸赛

[ 活动时间 ]
2026年3月20日 16:00 - 3月31日 23:59（UTC+8）

[ 活动内容 ]
1.用户在 Ave.ai平台上进行合约交易，按照累计交易量实时排名，前50名可获得3,000 U 空投瓜分资格，前5名可获得AVE定制行李拉杆箱*1。
2.通过Ave.ai平台合约交易股票、贵金属、原油将享受加成，排行榜统计该部分交易量为实际交易量的1.1倍。

活动链接：https://perp.aveai.trade/?lang=cn
  `: `
Event Name
    Ave 2026 Q1 Perps Trading Championship
Event Period
    March 20, 2026, 16:00 – March 31, 2026, 23:59 (UTC+8)
Event Details
    1. Users trade perpetual contracts on the Ave.ai platform and are ranked in real time based on cumulative trading volume. The top 50 traders will share a $3,000 airdrop reward pool.Top 5 participants will each receive one AVE premium custom suitcase.
    2. Trading stocks, precious metals, and crude oil via AVE perpetual contracts will receive a bonus multiplier, with these volumes counted as 1.1x toward the leaderboard.

Event Link
👉 https://perp.aveai.trade/?lang=en
  `
  clipboardWrite(text).then(() => {
    showToast({
      message: t('copySuccess'),
    });
    show.value = false
  })
}

function formatIcon(logo: string, chain: string, symbol: string) {
  if (logo) {
    return 'https://www.iconaves.com/' + logo
  }
  return formatDefaultIcon(chain, symbol)
}

function handleWalletAddress(address: string) {
  return address ? address?.slice(0, 6) + '...' + address?.slice(-4) : ''
}


let userAgent = window.navigator.userAgent
let isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
let isShowJoinBtn = true
// let isShowJoinBtn = isMobile && !(/Ave\.ai/i.test(userAgent)) || !isMobile
// let isShowJoinBtn = !(/iPhone|iPad|iPod|iOS/i.test(userAgent) && (/Ave\.ai/i.test(userAgent)) )

function _join() {
  if (window?.main?.openHomeRankingPage) {
    window?.main?.openHomeRankingPage()
    return
  }
  callIos('routeTo', 'native://m.ave.ai/market/index')
  let userAgent = window.navigator.userAgent
  // 如果是 pc
  let isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
  if (!isMobile) {
    window.open('https://pro.ave.ai/markets')
    return
  }
  if (!(/Ave\.ai/i.test(userAgent))) {
    openApp()
    return
  }
}

function openApp() {
  // 如果是 ios
  let isIos = /iPhone|iPad|iPod|iOS/i.test(userAgent)
  if (isIos) {
    window.open('https://m.ave.ai/market/bsc')
  }
  // location.href="ave://link.ave.ai/kline?token=0x8773af45b12e8125ed86ffa07cdc875824815989&chain=bsc"
  const option = {
    scheme: {
      protocol: 'ave'
    },
    appstore: 'https://apps.apple.com/us/app/memetracker/id6741381461',
    yingyongbao: 'https://ossaveai.com/oss/app/ave.ai.apk',
    fallback: new RegExp('iPhone|iPad|iPod', 'i').test(navigator.userAgent)
      ? 'https://apps.apple.com/us/app/memetracker/id6741381461'
      : 'https://ossaveai.com/oss/app/ave.ai.apk',
    timeout: 2000
  }
  const lib = new CallApp(option)
  lib.open({
    path: 'link.ave.ai/app',
    // param: {
    //   token:'0x953783617a71a888f8b04f397f2c9e1a7c37af7e',
    //   chain:'bsc'
    // }
  })
}



let rankList = ref({
  start_time: '',
  end_time: '',
  results: [],
  self: null
} as Awaited<ReturnType<typeof getRank2>>)

let visible = ref(true)

function getRankLoop() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
  timer = setInterval(() => {
    if (!visible.value) return
    _getRank2()
  }, 10000)
}
function _getRank2() {
  getRank2().then(res => {
    rankList.value = res
    // getMyRank()
  }).catch(e => {
    myAddress.value = '接口请求失败-----' + e
  }).finally(() => {
  })
}

function init() {
  getRankLoop()
  _getRank2()
}
onUnmounted(() => {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
  document.removeEventListener('visibilitychange', handleVisibilitychange);
})
function handleVisibilitychange() {
  if (document.visibilityState === 'visible') {
    visible.value = true
    console.log('页面在前台');
  } else {
    visible.value = false
    console.log('页面在后台');
  }
}

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilitychange);
  nextTick(() => {
    init()
    // const rect = useRect(root);
    // console.log('rect',rect)
    // offset.value={
    //   y:rect.height-120,
    // }
  })
  // bot_getWalletsAllChain().then(res => {
  //   bot_wallet.value = res||'123'
  //   // useBotStore().setDeWallet(bot_wallet.value)
  // })
  // console.log('init',useBotStore().DeWallet.value)
})
</script>
<style>
#app {
  background: #F3F8FA;
}
</style>
<style scoped lang="scss">
.w-part {
  position: relative;
  border-radius: 12px;
  border: 2px solid rgba(71, 76, 37, 1);

  .t {
    position: absolute;
    left: -1px;
    top: -12px;
    z-index: 1;
  }

  &.part1 {
    padding: 42.28px 0px 19.72px 32.87px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part2 {
    padding: 50px 24px 21px 16px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part3 {
    padding: 46px calc(15% * 100 / 282) 24px calc(15% * 100 / 282);
    background: #fff;
    border-radius: 12px;
    border: 0 none;
  }

  &.part31 {
    padding: 48px calc(15% * 100 / 282) 16px calc(15% * 100 / 282);
    background: #141414;
    border-radius: 12px;
    border: 0 none;
  }

  &.part4 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part5 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part6 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part7 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part8 {
    padding: calc(46% * 100 / 375) calc(31% * 100 / 375) calc(38% * 100 / 375) calc(31% * 100 / 375);
    background: linear-gradient(180.17deg, #000000 0.15%, #00221D 67.2%);
    border: 1px solid #09FE0233
  }
}

.home-container {
  position: relative;
  max-width: 500px;
  margin: 0 auto;
  background: #F3F8FA;
  // background-image: url('../assets/images/v2/bg.png');
  // background-size: 100% auto;
  // background-repeat: no-repeat;
  // background-position: top center;
  min-height: 100vh;

  // padding: 30px 20px;
  .t0 {
    display: flex;
    justify-items: center;
    justify-content: center;
    // border: 8px solid #22DEAC;
    color: #F3F8FA;
    line-height: 1;

    >div {
      background: #22DEAC;
      padding: 8px;
      border-radius: 10px;
      margin: 10px 0;
      // text-shadow: 0 0 8px #22DEAC;
      // background-clip: text;
      // color: transparent;

    }
  }

  .rewards-container {
    transform: skew(-10deg) rotate(-3deg);

    img {
      transform: skew(10deg) rotate(3deg) translateY(-8px);
    }
  }

  .rewards-list {
    background: transparent;
    font-size: 14px;
    font-weight: 400;
    color: #000515;
    padding: 3px 20px 3px 28px;
    line-height: 1.5;

    li {
      transform: skew(10deg);
    }
  }

  .t1 {
    // margin-top: calc(100% * 1.872 - 190px);
  }

  .box-border {
    /* border: 1px solid #22DEAC; */
    position: relative;
    /* padding: 30px 12px 20px; */

    img {
      &.t_l {
        position: absolute;
        top: 0;
        left: 0;
      }

      &.t_r {
        position: absolute;
        top: 0;
        right: 0;
      }

      &.b_l {
        position: absolute;
        bottom: 0;
        left: 0;
      }

      &.b_r {
        position: absolute;
        bottom: 0;
        right: 0;
      }
    }
  }

  .count-down-box {
    border: 1px solid #22DEAC;
    position: relative;
    padding: 30px 12px 20px;

    img {
      position: absolute;

      &.t_l {
        top: 0;
        left: 0;
      }

      &.t_r {
        top: 0;
        right: 0;
      }

      &.b_l {
        bottom: 0;
        left: 0;
      }

      &.b_r {
        bottom: 0;
        right: 0;
      }
    }
  }

  .t2 {
    background-image: url('../assets/images/v2/t2.svg');
    background-size: 100% auto;
    background-repeat: no-repeat;
    background-position: bottom center;
    color: #000515;
    padding: 8px 0 15px;
    text-align: center;
  }

  .t3 {
    background-image: url('../assets/images/v2/t3.svg');
    background-size: 100% auto;
    background-repeat: no-repeat;
    background-position: bottom center;
    color: #000515;
    padding: 16px 0 9px;
    text-align: center;
  }

  .bg-rank-1 {
    margin-top: -20px;
    text-align: center;
    width: 100%;
    background-image: url('../assets/images/v2/b1.svg');
    background-size: 100% auto;
    background-repeat: no-repeat;
    background-position: top center;
    padding: 55px 11px 10px;
  }

  .rank-list {
    border-collapse: collapse;
    font-weight: 400;
    border: none;
    /* border-color: #22DEAC; */

    th,
    td {
      padding: 5px 1px;
      padding-left: 0;
      margin: 0;
      border: none;
      text-align: center;

      &:first-child {
        text-align: left;
        width: calc(60% / 305 * 100);
        padding-left: calc(20% / 305 * 100);
      }

      &:last-child {
        text-align: right;
        padding-right: calc(20% / 305 * 100);
      }
    }

    th {
      color: #2A2A2A;
      font-weight: 400;
      font-size: 12px;
      background-color: transparent;
      height: 30px;
    }

    td {
      /* font-size: 13px; */
      padding-top: 8px;
      padding-bottom: 8px;
      padding-left: 0;
      padding-right: calc(8% / 305 * 100);
      min-height: 48px;
      color: #2A2A2A;
    }

    tr {
      display: table;
      width: 100%;
      table-layout: fixed;
    }

    tbody {
      /* max-height: 480px; */
      overflow-y: auto;
      display: block;

      tr {
        .index {
          display: inline-flex;
          color: #8E84EB12;
          font-size: 12px;
          border-radius: 50%;
          height: 18px;
          width: 18px;
          align-items: center;
          justify-content: center;
          background-color: transparent;
        }

        &:nth-child(2n) {
          td {
            background: #09FE0200;

            .index {
              background-color: #0A61FF;
              color: #fff;
            }
          }
        }

        &:nth-child(2n - 1) {
          td {
            background: #F3F8FA;

            .index {
              background-color: #0A61FF;
              color: #fff;
            }
          }
        }

        &:nth-child(1) {
          td {
            .index {
              background-color: #EACD71;
              color: #fff;
            }
          }
        }

        &:nth-child(2) {
          td {
            .index {
              background-color: #959CA7;
              color: #fff;
            }
          }
        }

        &:nth-child(3) {
          td {
            .index {
              background-color: #DF6418;
              color: #fff;
            }
          }
        }
      }
    }

  }
}

.footer-box {
  margin: 0 auto;
  background: #fff;
  position: fixed;
  z-index: 2;
  padding: 16px 24px;
  bottom: 0;
  left: 0;
  width: 100%;
  --van-button-default-font-size: 16px;
  --van-button-large-height: 40px;
}

.footer-box2 {
  /* margin: 0 auto;
  background: #000; */
  position: fixed;
  z-index: 1;
  /* padding: 20px 20px; */
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  margin: 0 auto;
  width: 100%;
  max-width: 500px;
  --van-button-default-font-size: 24px;
  --van-button-large-height: 46px;
}

img {
  /* Safari和Chrome */
  -webkit-user-drag: none;
  /* 所有浏览器 */
  user-select: none;
  -moz-user-select: none;
  -webkit-user-select: none;
  -ms-user-select: none;
}

@keyframes rotateBox {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.loading {
  transform-origin: center center;
  /* 以每秒 1 度的速度顺时针旋转 */
  animation: rotateBox 1s linear infinite;
}

@keyframes rotateBox {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.loading {
  transform-origin: center center;
  /* 以每秒 1 度的速度顺时针旋转 */
  animation: rotateBox 1s linear infinite;
}
</style>
