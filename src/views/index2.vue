<template>
  <div class="home-container">
    <div class="relative">
      <img v-if="locale === 'zh-cn'" class="w-100%" src="../assets/images/v6pc/top-cn.png" alt="" srcset=""
        style="z-index: 998;">
      <img v-else src="../assets/images/v6pc/top-en.png" class="w-100%" alt="" srcset="" style="z-index: 998;">
      <div class="pl-100px pr-100px mt--23.5px" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);">
        <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t1-cn.svg" alt=""
              srcset="">
        <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t1-en.svg" alt="" srcset="">
      </div>
    </div>
    <div class="mt-32px pl-100px pr-100px relative" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);overflow: hidden;">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t2-cn.svg" alt=""
            srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t2-en.svg" alt="" srcset="">
    </div>
    <div class="mt-32px pl-100px pr-100px relative" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);overflow: hidden;">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t3-cn.svg" alt=""
            srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t3-en.svg" alt="" srcset="">
    </div>
    <div class="mt-32px pl-100px pr-100px" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t4-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t4-en.svg" alt="" srcset="">
     </div>
     <div class="mt-32px pl-100px pr-100px" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t5-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t5-en.svg" alt="" srcset="">
    </div>
    <!-- <div class="mt-32px pl-100px pr-100px" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t6-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t6-en.svg" alt="" srcset="">
    </div> -->
    <div class="mt-32px pl-100px pr-100px" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t7-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t7-en.svg" alt="" srcset="">
    </div>
    <div class="mt-32px pl-100px pr-100px relative" style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v6pc/t8-cn.svg" alt=""
            srcset=""/>
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v6pc/t8-en.svg" alt="" srcset="">
      <div style="position: absolute;width: 100%;height: calc(63% * 100 / 134);padding: 0 calc(138% / 1200 * 100) 0 calc(132% / 1200 * 100); bottom: 0px;left: 0px; display: flex; gap: calc(35% * 100 / 63);" class="flex flex-col" :style="{paddingRight:locale !== 'zh-cn'?'calc(164% / 1200 * 100)':'calc(138% / 1200 * 100)'}">
        <div class='w-100%' style="height: calc(35% * 100 / 63)">
          <template v-if="locale !== 'zh-cn'">
            <span @click="openBrowser('https://x.com/aveai_info')" class="inline-block h-100%" style="cursor: pointer;  width: calc(35% * 100 / 904); margin-right: calc(16% * 100 / 904); border:1px solid white;" />
            <span @click="openBrowser('https://x.com/four_meme_')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(99% * 100 / 904); margin-right: calc(16% * 100 / 904);border:1px solid white;" />
            <span @click="openBrowser('https://x.com/four_meme_')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(141% * 100 / 904);margin-right: calc(78% * 100 / 904); border:1px solid white;" />
            <span @click="openBrowser('https://t.me/aveaicommunity100')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(35% * 100 / 904); margin-right: calc(16% * 100 / 904);border:1px solid white;" />
            <span @click="openBrowser('https://t.me/four_meme')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(99% * 100 / 904); margin-right: calc(16% * 100 / 904);border:1px solid white;" />
            <span @click="openBrowser('https://x.com/four_meme_')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(141% * 100 / 904);border:1px solid white;" />
          </template>
          <template v-else>
            <span @click="openBrowser('https://x.com/aveai_info')" class="inline-block h-100%" style="cursor: pointer;  width: calc(35% * 100 / 930); margin-right: calc(16% * 100 / 930); border:1px solid white;" />
            <span @click="openBrowser('https://x.com/four_meme_')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(99% * 100 / 930); margin-right: calc(16% * 100 / 930);border:1px solid white;" />
            <span @click="openBrowser('https://x.com/four_meme_')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(141% * 100 / 930);margin-right: calc(58% * 100 / 930); border:1px solid white;" />
            <span @click="openBrowser('https://t.me/aveaicommunity100')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(35% * 100 / 930); margin-right: calc(16% * 100 / 930);border:1px solid white;" />
            <span @click="openBrowser('https://t.me/four_meme')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(99% * 100 / 930); margin-right: calc(16% * 100 / 930);border:1px solid white;" />
            <span @click="openBrowser('https://x.com/four_meme_')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(141% * 100 / 930);border:1px solid white;" />
          </template>
        </div>
        <!-- <div class='w-100%' style="height: calc(35% * 100 / 63);">
          <span @click="openBrowser('https://t.me/aveaicommunity100')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(35% * 100 / 930); margin-right: calc(9% * 100 / 930);border:1px solid white;" />
          <span @click="openBrowser('https://t.me/four_meme')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(99% * 100 / 930); margin-right: calc(9% * 100 / 930);border:1px solid white;" />
          <span @click="openBrowser('https://x.com/four_meme_')"  class="inline-block h-100%" style="cursor: pointer;  width: calc(141% * 100 / 930);border:1px solid white;" />
        </div> -->
      </div>
    </div>
    <div class='mt-21px pb-40px  pl-100px pr-100px' style="padding-left: calc(100% / 1200 * 100);padding-right: calc(100% / 1200 * 100);">
      <img v-if="locale === 'zh-cn'" src="../assets/images/v6pc/footer-cn.svg" alt="" style="width: 100%;height: auto;">
      <img v-else src="../assets/images/v6pc/footer-en.svg" alt="" style="width: 100%;height: auto;">
    </div>
  </div>
  <template v-if="isShowJoinBtn">
    <div class="footer-box flex justify-center">
      <van-button @click.stop="_join" color="#1C0130" block size="large"
        style="color:#FFF;font-weight: 600;max-width: 1440px;">{{ $t('joinNow') }}</van-button>
    </div>
    <div class="h-86px"></div>
  </template>

</template>

<script setup lang='ts'>

import { useValidateStore ,useBotStore} from '~/stores'
import { getRank2 ,bot_getWalletsAllChain,getMyRankApi} from '~/api'
import { formatDefaultIcon, formatNumber2 ,openBrowser} from '~/utils/utils'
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
  }
}
let { locale } = useI18n()

// 开始时间：2025-3-22 0:00（UTC+8）
// 结束时间：2025-3-31 23:59（UTC+8)

let d0 = new Date('2025-03-22T00:00:00+08:00').getTime()
let d1 = new Date('2025-03-31T23:59:59+08:00').getTime()
let data = ref(0 as any) 
let data2 = ref(0 as any) 
let loading = ref(false) 
const id=ref('' as any)
const self=ref('' as any)
const myAddress=ref('' as any)
const user_address=ref('' as any)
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
  let address:any=''
  let tgUid:any=''
  let queryString = location.search
  let params = new URLSearchParams(queryString)
  address = (params.get('wallet') || params.get('address')) as string
  tgUid= (params.get('tgUid')) as string
  if ((window as WebviewWindow)?.bot_wallet?.wallet) {
    address = (window as WebviewWindow)?.bot_wallet?.wallet
  }
  if ((window as WebviewWindow)?.bot_wallet?.tgUid) {
    tgUid = (window as WebviewWindow)?.bot_wallet?.tgUid
  }
  id.value = tgUid
  user_address.value = address
  if(!(address || tgUid)) return 
  loading.value = true
  getMyRankApi({user_address:address||'',guid:tgUid||''}).then(res => {
    const selfAddress = res?.self?.creator_address
    // const selfAddress =  rankList.value?.self?.creator_address
    data.value = formatNumber2(res?.self?.total_tx_volume || 0, 1, 4, 1000)
    console.log('getMyRankApi',data.value,selfAddress)
    // console.log(rankList.value)
    const result = rankList.value.results.filter((item, index) => {
      item.index = index+1
      return item.creator_address === selfAddress
    })[0]
    if (result) {
      data2.value = result.index
    }
    myAddress.value = selfAddress || ''
    self.value = JSON.stringify(res?.self) || ''
  }).catch(e => {
    myAddress.value =  '接口请求失败-----'+e
  }).finally(() => {
    loading.value = false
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
let isShowJoinBtn = isMobile && !(/Ave\.ai/i.test(userAgent)) || !isMobile


function _join() {
  let userAgent = window.navigator.userAgent
  // 如果是 pc
  let isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
  if (!isMobile) {
    window.open('https://ave.ai/')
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
    path: 'openapp',
    // param: { url: 'https://swap.ave.ai?uc=1' }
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
    if(!visible.value) return
    _getRank2()
  },10000 )
}
function _getRank2() {
  getRank2().then(res => {
    rankList.value = res
    getMyRank()
  }).catch(e => {
    myAddress.value =  '接口请求失败-----'+e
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
function handleVisibilitychange(){
  if (document.visibilityState === 'visible') {
      visible.value = true
      console.log('页面在前台');
  } else {
      visible.value = false
      console.log('页面在后台');
  }
}

onMounted(() => {
  // document.addEventListener('visibilitychange', handleVisibilitychange);
  // nextTick(()=>{
  //   init()
  // })
  // bot_getWalletsAllChain().then(res => {
  //   bot_wallet.value = res||'123'
  //   // useBotStore().setDeWallet(bot_wallet.value)
  // })
  // console.log('init',useBotStore().DeWallet.value)
})

</script>
<style>
#app {
  background: #000;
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
    padding: 46px calc(15% * 100 / 335) 51px calc(15% * 100 / 335);
    background: #141414;
    border-radius: 12px;
    border:0 none;
  }
  &.part31 {
    padding: 48px calc(15% * 100 / 335) 16px calc(15% * 100 / 335);
    background: #141414;
    border-radius: 12px;
    border:0 none;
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
    background:linear-gradient(180.17deg, #000000 0.15%, #00221D 67.2%);
    border: 1px solid #09FE0233
  }
}

.home-container {
  position: relative;
  max-width: 1440px;
  margin: 0 auto;
  background: #000000;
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
    color: #000000;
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
    background: #22DEAC;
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
      &:first-child{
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
      color: #000000;
      font-weight: 400;
      font-size: 12px;
      background-color: #09FE02;
      height: 30px;
    }

    td {
      /* font-size: 13px; */
      padding-top: 8px;
      padding-bottom: 8px;
      padding-left: 0;
      padding-right: calc(8% / 305 * 100);
      min-height: 48px;
      color: #fff;
    }
    tr{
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
          color: #080803;
          font-size: 12px;
          border-radius: 50%;
          height: 18px;
          width: 18px;
          align-items: center;
          justify-content: center;
          background-color: #09FE02;
        }

        &:nth-child(2n) {
          td {
            background: #09FE0200;
            .index {
              /* background-color: #fff; */
            }
          }
        }

        &:nth-child(2n - 1) {
          td {
            background: #09FE020F;
            .index {
              /* background-color: #22DEAC; */
            }
          }
        }
      }
    }

  }
}

.footer-box {
  margin: 0 auto;
  background: #000;
  position: fixed;
  z-index: 2;
  padding: 20px 20px;
  bottom: 0;
  left: 0;
  width: 100%;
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
</style>
