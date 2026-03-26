<script setup lang='ts'>
import { showToast } from 'vant'
import { useI18n } from 'vue-i18n'
import CallApp from 'callapp-lib'
import { getRank2 } from '~/api'
import { callIos, clipboardWrite, formatNumber2, openBrowser } from '~/utils/utils'

const { locale, t } = useI18n()

// 开始时间：2025-3-22 0:00（UTC+8）
// 结束时间：2025-3-31 23:59（UTC+8)
const show = ref(false)
const myAddress = ref('' as any)
let timer: ReturnType<typeof setInterval> | null = null

const isShowVolume = ref(true)

function getFontSize(isMobile: any, index: number) {
  if (isMobile)
    return `${index >= 100 ? 10 / 37.5 : 12 / 37.5}rem`
  return `${index >= 100 ? 14 / 37.5 : 16 / 37.5}rem`
}

function shareMsg() {
  const text = locale.value === 'zh-cn'
    ? `
[ 活动名称 ]
AVE 团队交易赛 - 组队开战 · 一战封神

[ 活动时间 ]
2026年3月27日 16:00 - 4月6日 23:59（UTC+8）

[ 活动内容 ]
每位群主作为队长，通过队长的ave平台返佣链接邀请好友并组建战队
每个团队成员需达到9名有效用户（即包括队长在内累计10人）方可参赛
所有参赛队员需是通过本队队长的一级邀请链接注册，并由队长统一提交自己及所有队员AVE Bot账户下的Evm地址后进行交易，交易量才会被统计（队长通过活动页面的报名表格提交信息，否则将影响战队排名）
官方审核通过后即报名成功，完成交易后即可登上排行榜。团队总交易量将作为唯一排名依据，活动期间内[2026年3月27日 16:00 - 4月6日 23:59（UTC+8）]全部交易量全部计入统计，交易进行可先于报名成功时间

[活动链接]
https://team.aveai.trade/?lang=cn
  `
    : `
[ Event Name ]
 AVE Team Trading Competition – Team Up & Dominate the Leaderboard

[ Event Period ]
 March 27, 2026, 16:00 – April 6, 2026, 23:59 (UTC+8)

[ Event Details ]
Each community owner will act as the team captain and invite friends via their AVE referral link to form a team.
Each team must have at least 9 valid members (10 members in total including the captain) to qualify.
All participants must register through the captain’s direct referral link. The captain must submit the EVM addresses of all team members (including their own) under their AVE Bot account before trading. Only trading volume from submitted addresses will be counted.
The captain must submit the information via the event registration form on the event page; otherwise, the team ranking may be affected. Once approved by the official team, the team will be considered successfully registered. After trading, the team will appear on the leaderboard. Team total trading volume will be the only ranking criterion.

During the event period (March 27, 2026, 16:00 – April 6, 2026, 23:59 UTC+8), all trading volume will be counted. Trading completed before registration approval will still be included in the total trading volume.

Event Link
https://team.aveai.trade/?lang=en
  `
  clipboardWrite(text).then(() => {
    showToast({
      message: t('copySuccess'),
    });
    show.value = false
  })
}

function handleWalletAddress(address: string) {
  return address ? `${address?.slice(0, 6)}...${address?.slice(-4)}` : ''
}

function getRankImage(index: number) {
  if (index > 4)
    return new URL('../assets/images/v8/top-4.png', import.meta.url).href
  return new URL(`../assets/images/v8/top-${index}.png`, import.meta.url).href
}

const userAgent = window.navigator.userAgent
const isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
const isShowJoinBtn = true
// let isShowJoinBtn = isMobile && !(/Ave\.ai/i.test(userAgent)) || !isMobile
// let isShowJoinBtn = !(/iPhone|iPad|iPod|iOS/i.test(userAgent) && (/Ave\.ai/i.test(userAgent)) )

function _join() {
  if (window?.main?.openHomeRankingPage) {
    window?.main?.openHomeRankingPage()
    return
  }
  callIos('routeTo', 'native://https://forms.gle/VubZjKNEBSH4droB9')
  const userAgent = window.navigator.userAgent
  // 如果是 pc
  const isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
  if (!isMobile) {
    window.open('https://forms.gle/VubZjKNEBSH4droB9')
    return
  }
  if (!(/Ave\.ai/i.test(userAgent)))
    openApp()
}

function openApp() {
  // 如果是 ios
  const isIos = /iPhone|iPad|iPod|iOS/i.test(userAgent)
  if (isIos)
    window.open('https://forms.gle/VubZjKNEBSH4droB9')
  // location.href="ave://link.ave.ai/kline?token=0x8773af45b12e8125ed86ffa07cdc875824815989&chain=bsc"
  const option = {
    scheme: {
      protocol: 'ave',
    },
    appstore: 'https://apps.apple.com/us/app/memetracker/id6741381461',
    yingyongbao: 'https://ossaveai.com/oss/app/ave.ai.apk',
    fallback: /iPhone|iPad|iPod/i.test(navigator.userAgent)
      ? 'https://apps.apple.com/us/app/memetracker/id6741381461'
      : 'https://ossaveai.com/oss/app/ave.ai.apk',
    timeout: 2000,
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

const rankList = ref({
  start_time: '',
  end_time: '',
  results: [],
  self: null,
} as Awaited<ReturnType<typeof getRank2>>)

const visible = ref(true)

function getRankLoop() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
  timer = setInterval(() => {
    if (!visible.value)
      return
    _getRank2()
  }, 10000)
}
function _getRank2() {
  getRank2().then((res) => {
    rankList.value = res
  }).catch((e) => {
    myAddress.value = `接口请求失败-----${e}`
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
  document.removeEventListener('visibilitychange', handleVisibilitychange)
})
function handleVisibilitychange() {
  if (document.visibilityState === 'visible')
    visible.value = true
  visible.value = false
}

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilitychange)
  nextTick(() => {
    init()
  })
})
</script>

<template>
  <div class="home-container">
    <div class="relative">
      <img
        v-if="locale === 'zh-cn'"
        class="w-100%"
        src="../assets/images/v8/top-cn.png"
        alt="" srcset=""
        style="z-index: 998;"
      >
      <img v-else class="w-100%" src="../assets/images/v8/top-en.png" alt="" srcset="" style="z-index: 998;">
      <div
        class="pl-20px pr-20px mt--50px"
        style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);"
      >
        <img
          v-if="locale === 'zh-cn'"
          style="width: 100%;height: auto;"
          src="../assets/images/v8/t1-cn.svg"
          alt=""
          srcset=""
        >
        <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t1-en.svg" alt="" srcset="">
        <div class="absolute bottom-20px w-full opacity-0">
          <van-button block size="large" @click.stop="_join">
            {{ $t('joinNow') }}
          </van-button>
        </div>
        <div class="absolute bottom-170px right-10px w-full">
          <div class="w-40px h-40px flex float-right items-center justify-center rounded-50% cursor-pointer" @click="show = true">
            <!-- <van-icon name="share-o" class="inline-block"></van-icon> -->
            <img src="../assets/images/v8/share.svg" alt="" class="inline-block">
          </div>
        </div>
      </div>
    </div>
    <!-- 活动规则 -->
    <div
      class="mt-30px pl-20px pr-20px relative"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);overflow: hidden;"
    >
      <img
        v-if="locale === 'zh-cn'"
        style="width: 100%;height: auto;"
        src="../assets/images/v8/t2-1-cn.svg"
        alt=""
        srcset=""
      >
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t2-1-en.svg" alt="" srcset="">
    </div>
    <!-- 奖励分配 -->
    <div
      class="mt-30px pl-20px pr-20px relative"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);overflow: hidden;"
    >
      <img
        v-if="locale === 'zh-cn'"
        style="width: 100%;height: auto;" src="../assets/images/v8/t2-cn.svg" alt=""
        srcset=""
      >
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t2-en.svg" alt="" srcset="">
    </div>

    <div
      class="mt-40px pl-20px pr-20px"
      style="padding-left: calc(20% / 375 * 100);
      padding-right: calc(20% / 375 * 100);"
    >
      <div class="w-part part3" :class="!isMobile ? 'pt-61.33px!' : ''">
        <div class="t lh-none w-100%">
          <img
            v-if="locale === 'zh-cn'"
            style="width: calc(137% / 335 * 100);
            height: auto;"
            src="../assets/images/v8/t3-cn.svg"
            alt=""
            srcset=""
          >
          <img
            v-else
            style="width: calc(179% / 335 * 100);height: auto;"
            src="../assets/images/v8/t3-en.svg"
            alt=""
            srcset=""
          >
        </div>
        <div class="flex item s-center justify-between lh-none">
          <template v-if="rankList?.results?.length > 0">
            <div class="box-border flex flex-col items-center w-100%">
              <table v-if="(rankList?.results?.slice?.(0) || [])?.length > 0" class="rank-list w-100%">
                <thead
                  class="text-12px font-400"
                  :class="{ 'important-text-10px': locale === 'en', 'text-16px!': !isMobile }"
                >
                  <tr>
                    <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('ranking') }}</th>
                    <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('teamName') }}</th>
                    <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('totalVolume') }}</th>
                  </tr>
                </thead>
                <tbody :class="[!isMobile ? 'max-h-640px!' : 'max-h-480px!']">
                  <tr
                    v-for="(item, index) in (rankList?.results?.slice?.(0) || [])"
                    :key="index"
                    :class="[!isMobile ? 'text-17.333px! h-64px!' : 'h-48px! text-13px!']"
                  >
                    <td>
                      <div class="flex gap-8px items-center">
                        <div
                          class="index"
                          :class="{ 'h-24px! w-24px!': !isMobile }"
                          :style="{ fontSize: getFontSize(isMobile, index + 1) }"
                        >
                          {{ index + 1 }}
                        </div>
                        <img :src="getRankImage(index + 1)" class="w-32px">
                      </div>
                    </td>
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
    <!-- 排名规则 -->
    <div
      class="mt-30px pl-20px pr-20px"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);"
    >
      <img
        v-if="locale === 'zh-cn'"
        style="width: 100%;height: auto;"
        src="../assets/images/v8/t5-cn.svg"
        alt=""
        srcset=""
      >
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t5-en.svg" alt="" srcset="">
    </div>
    <!-- 联系我们 -->
    <div
      class="mt-30px pl-20px pr-20px relative"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);"
    >
      <img
        v-if="locale === 'zh-cn'"
        style="width: 100%;height: auto;"
        src="../assets/images/v8/t8-cn.svg"
        alt=""
        srcset=""
      >
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t8-en.svg" alt="" srcset="">
      <div
        style="position: absolute;width: 100%;height: calc(90.5% * 100 / 154.5);padding: 0 calc(41% / 375 * 100) 0 calc(40% / 375 * 100); bottom: 0px;left: 0px; display: flex; gap: calc(14.5% * 100 / 90.5);"
        class="flex flex-col"
      >
        <div class="w-100%" style="height: calc(35% * 100 / 90.5);">
          <span
            class="inline-block h-100%"
            style="cursor: pointer;  width: calc(35% * 100 / 293); margin-right: calc(9% * 100 / 293);"
          />
          <span
            class="inline-block h-100%"
            style="cursor: pointer;  width: calc(99% * 100 / 293); margin-right: calc(9% * 100 / 293);"
            @click="openBrowser(locale === 'zh-cn' ? 'https://x.com/aveai_info' : 'https://x.com/AveaiGlobal?s=20')"
          />
          <span
            class="inline-block h-100%"
            style="cursor: pointer;  width: calc(140% * 100 / 293);"
            @click="openBrowser('https://t.me/+XO3EZu8UnSczMmQ1')"
          />
        </div>
      </div>
    </div>
    <!-- 注意事项 -->
    <div
      class="mt-30px pl-20px pr-20px"
      style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);"
    >
      <img
        v-if="locale === 'zh-cn'"
        style="width: 100%;height: auto;"
        src="../assets/images/v8/t7-cn.svg"
        alt=""
        srcset=""
      >
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v8/t7-en.svg" alt="" srcset="">
    </div>

    <div
      class="mt-4px pt-22px pb-90px"
      :class="locale === 'zh-cn' ? 'pl-68.82px pr-68.82px' : 'pl-42px pr-41.92px'"
      :style="[{ paddingLeft: locale === 'zh-cn' ? 'calc(68.82% / 375 * 100)' : 'calc(42% / 375 * 100)' }, { paddingRight: locale === 'zh-cn' ? 'calc(68.82% / 375 * 100)' : 'calc(42% / 375 * 100)' }]"
    >
      <img v-if="locale === 'zh-cn'" src="../assets/images/v8/footer-cn.svg" alt="" style="width: 100%;height: auto;">
      <img v-else src="../assets/images/v8/footer-en.svg" alt="" style="width: 100%;height: auto;">
    </div>
  </div>
  <!-- 立即报名 -->
  <template v-if="isShowJoinBtn">
    <div class="footer-box flex justify-center">
      <van-button
        color="linear-gradient(90deg, #005AFF -2.42%, #6A9EFF 95.38%)"
        block
        size="large"
        style="color:#fff;font-weight: 600;max-width: 500px; border-radius: 10px;"
        @click.stop="_join"
      >
        {{ $t('joinNow') }}
      </van-button>
    </div>
  </template>
  <van-popup v-model:show="show" position="bottom" class="!bg-transparent" round>
    <div class="bg-#FCFEFF! px-25px pt-44px pb-40px max-w-500px mx-auto">
      <div class="font-semibold text-16px leading-[100%] color-#2A2A2A mb-20px text-center">
        {{ $t('shareMsg') }}
      </div>
      <!-- <img v-if="locale === 'zh-cn'" src="../assets/images/v8/share-cn.webp" alt="" style="width: 100%;height: auto;" class="mb-24px">
      <img v-else src="../assets/images/v8/share-en.webp" alt="" style="width: 100%;height: auto;" class="mb-24px"> -->
      <van-button
        block
        size="normal"
        class="mb-16px!"
        style="color:#fff;font-weight: 600;max-width: 500px;"
        color="linear-gradient(90deg, #005AFF -2.42%, #6A9EFF 95.38%)"
        @click.stop="shareMsg"
      >
        {{ $t('CopyLink') }}
      </van-button>
      <van-button
        color="#F6F6F8"
        block
        style="color:#353535;font-weight: 600;max-width: 500px;" size="normal"
        @click.stop="show = false"
      >
        {{ $t('cancel') }}
      </van-button>
    </div>
  </van-popup>
</template>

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
    border-radius: 12px;
    border: 0 none;
    border-radius: 12px;
    color: #fff;
    background: (linear-gradient(180deg, rgba(9, 96, 255, 0.00) 0%, rgba(9, 96, 255, 0.32) 100%));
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
  background: #111;
  min-height: 100vh;
  overflow: hidden;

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
      color: #5D96FF;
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
      color: #fff;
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
          flex-shrink: 0;
          color: #8E84EB12;
          font-size: 14px;
          border-radius: 50%;
          height: 20px;
          width: 20px;
          align-items: center;
          justify-content: center;
        }

        &:nth-child(2n) {
          td {
            background: none;
            .index {
              background-color: #0A61FF;
              color: #fff;
              font-family: 'Anton', sans-serif;
            }
          }
        }

        &:nth-child(2n - 1) {
          td {
            background: rgba(255, 255, 255, 0.02);
            .index {
              background-color: #0A61FF;
              color: #fff;
              font-family: Anton;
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
main{
  background: #111;
}
.footer-box {
  margin: 0 auto;
  background: #111;
  position: fixed;
  z-index: 2;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 16px 20px;
  --van-button-default-font-size: 16px;
  --van-button-large-height: 40px;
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
