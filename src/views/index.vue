<script setup lang='ts'>
import { showToast } from 'vant'
import { useI18n } from 'vue-i18n'
import CallApp from 'callapp-lib'
import { storeToRefs } from 'pinia'
import { getRank2 } from '~/api/index'
import { callIos, clipboardWrite, formatNumber2, openBrowser } from '~/utils/utils'
import { readActivityFromUrl, useSiteConfigStore } from '~/stores/config'
import { resolveAssetUrl } from '~/utils/asset'

const { locale, t } = useI18n()
const siteStore = useSiteConfigStore()
const { config: siteConfig, activity: currentActivity } = storeToRefs(siteStore)

const show = ref(false)
let timer: ReturnType<typeof setInterval> | null = null
const isShowVolume = ref(true)

// 动态模块列表（按顺序渲染，按当前语言提取 i18n）
const moduleList = computed(() => {
  const arr = siteConfig.value?.modules?.list
  if (!Array.isArray(arr))
    return [] as Array<any>
  const lang = locale.value
  return arr.map((m: any) => {
    const i18n = (m && m.i18n) || {}
    const cur = i18n[lang] || i18n['zh-cn'] || i18n.en || {}
    const fb = i18n['zh-cn'] || {}
    return {
      ...m,
      title: cur.title || fb.title || '',
      content_html: cur.content_html || fb.content_html || '',
      // badge 按语言取，并兼容老数据顶层 m.badge
      badge: cur.badge || fb.badge || m.badge || '',
    }
  })
})
const bannerImage = computed(() => resolveAssetUrl(siteConfig.value?.banner?.image || ''))
const ctaJoin = computed(() => siteConfig.value?.cta?.join || { token: '', chain: '', name: '' } as any)

function getFontSize(isMobile: any, index: number) {
  if (isMobile)
    return `${index >= 100 ? 10 / 37.5 : 12 / 37.5}rem`
  return `${index >= 100 ? 14 / 37.5 : 16 / 37.5}rem`
}

function shareMsg() {
  const name = ctaJoin.value?.name || ''
  const langParam = locale.value === 'zh-cn' ? 'cn' : 'en'
  const url = `${location.origin}${location.pathname}?lang=${langParam}`
  // 优先使用后台配置的分享文案（支持占位符 {name} {url}），未配置时回退默认模板
  const tpl = (siteConfig.value?.share?.text || '').trim()
  const fallback = locale.value === 'zh-cn'
    ? `[ 活动名称 ]\nAVE X ${name} 交易冲榜赛\n\n[ 活动链接 ]\n${url}`
    : `[ Event Name ]\nAVE x ${name} Trading Competition\n\n[ Event Link ]\n${url}`
  const text = (tpl || fallback)
    .replace(/\{name\}/g, name)
    .replace(/\{url\}/g, url)
  clipboardWrite(text).then(() => {
    showToast({ message: t('copySuccess') })
    show.value = false
  })
}

function handleWalletAddress(address: string) {
  return address ? `${address?.slice(0, 6)}...${address?.slice(-4)}` : ''
}

const userAgent = window.navigator.userAgent
const isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
const isShowJoinBtn = true

function _join() {
  const token = ctaJoin.value?.token || ''
  const chain = ctaJoin.value?.chain || ''
  const name = ctaJoin.value?.name || ''
  const fallback = ctaJoin.value?.fallback || ''

  if (window?.main?.openMarket) {
    window?.main?.openMarket(token, chain)
    return
  }
  callIos('openWebKline', [token, chain, name])
  if (!isMobile) {
    if (fallback)
      window.open(fallback)
    return
  }
  if (!(/Ave\.ai/i.test(userAgent)))
    openApp()
}

function openApp() {
  const isIos = /iPhone|iPad|iPod|iOS/i.test(userAgent)
  const fallback = ctaJoin.value?.fallback
  if (isIos && fallback)
    window.open(fallback)
  const option = {
    scheme: { protocol: 'ave' },
    appstore: 'https://apps.apple.com/us/app/memetracker/id6741381461',
    yingyongbao: 'https://ossaveai.com/oss/app/ave.ai.apk',
    fallback: /iPhone|iPad|iPod/i.test(navigator.userAgent)
      ? 'https://apps.apple.com/us/app/memetracker/id6741381461'
      : 'https://ossaveai.com/oss/app/ave.ai.apk',
    timeout: 2000,
  }
  const lib = new CallApp(option)
  lib.open({
    path: 'link.ave.ai/kline',
    param: {
      token: ctaJoin.value?.token,
      chain: ctaJoin.value?.chain,
    },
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
  // 与 store.activity 保持一致，避免多处独立读 URL 导致不同步
  getRank2(currentActivity.value).then((res) => {
    rankList.value = res
  }).catch(() => {})
}

function init() {
  getRankLoop()
  _getRank2()
}

function handleHashChange() {
  // URL 上 activity 变更时重新按新活动加载配置与主题
  // 内部 store.load 会重新读 URL，applyThemeVars 同步刷新样式
  siteStore.load(locale.value)
  // 下一个 tick 拉一次对应活动的排行榜
  nextTick(() => _getRank2())
}

onUnmounted(() => {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
  document.removeEventListener('visibilitychange', handleVisibilitychange)
  window.removeEventListener('hashchange', handleHashChange)
  window.removeEventListener('popstate', handleHashChange)
})

function handleVisibilitychange() {
  if (document.visibilityState === 'visible')
    visible.value = true
  visible.value = false
}

onMounted(async () => {
  document.addEventListener('visibilitychange', handleVisibilitychange)
  // 监听 URL 上 activity 的变化（hash 路由下 activity 在 hash 后，会触发 hashchange）
  window.addEventListener('hashchange', handleHashChange)
  window.addEventListener('popstate', handleHashChange)
  // 首次进入：如果未加载，或者加载的 activity 与 URL 不一致（App.vue 预加载可能是 default），则重新拉取
  const expected = readActivityFromUrl()
  if (!siteStore.loaded || siteStore.activity !== expected)
    await siteStore.load(locale.value, expected)
  nextTick(() => {
    init()
  })
})

// 切换语言时重新加载配置
watch(locale, (lang) => {
  siteStore.load(lang)
})
</script>

<template>
  <div class="home-container">
    <!-- 头图 -->
    <div v-if="bannerImage" class="relative">
      <img class="w-100%" :src="bannerImage" alt="" srcset="" style="z-index: 998;">
    </div>
    <!-- 动态模块：按 modules.list 顺序渲染，类型决定外观 -->
    <template v-for="m in moduleList" :key="m.id">
      <!-- rich：标题 + 可选 badge + 富文本 -->
      <div
        v-if="m.type === 'rich' && (m.title || m.content_html)"
        class="card m-20px"
        style="padding-left: calc(15% / 375 * 100); padding-right: calc(15% / 375 * 100);"
      >
        <div class="card-title mb-14px color-[--third-color] text-14px flex justify-between content-center items-center">
          <span class="inline-flex items-center gap-2px">
            <span v-if="m.icon" class="module-icon" v-html="m.icon" />
            <span>{{ m.title }}</span>
          </span>
          <div
            v-if="m.badge"
            class="color-[--primary-color] border-1 border-color-[--primary-color] py-4px px-10px text-12px rounded-6px"
          >
            {{ m.badge }}
          </div>
        </div>
        <div v-if="m.content_html" class="rt-content color-[--main-color] text-[14px]" v-html="m.content_html" />
      </div>

      <!-- ranking：实时排行模块 -->
      <div
        v-else-if="m.type === 'ranking'"
        class="card m-20px"
        style="padding-left: calc(15% / 375 * 100); padding-right: calc(15% / 375 * 100);"
      >
        <div class="rank">
          <div class="card-title  mb-14px color-[--third-color] text-14px flex justify-between items-center">
            <span class="inline-flex items-center gap-2px">
              <span v-if="m.icon" class="module-icon" v-html="m.icon"></span>
              <span>{{ m.title || $t('ranking') }}</span>
            </span>
          </div>
          <div class="flex item s-center justify-between lh-none list">
            <template v-if="rankList?.results?.length > 0">
              <div class="box-border flex flex-col items-center w-100%">
                <table class="rank-list w-100%">
                  <thead
                    class="text-12px font-400"
                    :class="{ 'important-text-10px': locale === 'en', 'text-16px!': !isMobile }"
                  >
                    <tr>
                      <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('ranking') }}</th>
                      <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('walletAddress') }}</th>
                      <th :class="{ 'text-16px! h-40px!': !isMobile }">{{ $t('totalVolume') }}</th>
                    </tr>
                  </thead>
                  <tbody :class="[!isMobile ? 'max-h-640px!' : 'max-h-480px!']">
                    <tr
                      v-for="(item, index) in ((rankList?.results || []).slice(0, (Number(m.max_count) > 0 ? Number(m.max_count) : undefined)))"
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
                        </div>
                      </td>
                      <td>
                        <div class="flex items-center" style="text-align: left;">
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

      <!-- contact：联系我们模块 -->
      <div
        v-else-if="m.type === 'contact' && (m.title || m.content_html || m.links || m.items)"
        class="card m-20px relative"
        style="padding-left: calc(15% / 375 * 100); padding-right: calc(15% / 375 * 100);"
      >
        <div v-if="m.title" class="card-title mb-14px color-[--third-color] text-14px inline-flex items-center gap-2px">
          <span v-if="m.icon" class="module-icon" v-html="m.icon" />
          <span>{{ m.title }}</span>
        </div>
        <div v-if="m.content_html" class="rt-content" v-html="m.content_html" />
        <!-- 新结构化 items -->
        <div v-if="m.items && m.items.length" class="contact-grid mt-12px">
          <span
            v-for="(ci, ciIdx) in m.items"
            :key="ciIdx"
            :class="ci.type === 'website' ? 'contact-link-website' : 'contact-link-item'"
            @click="openBrowser(ci.url)"
          >
            <!-- 官网类型：圆形 logo -->
            <template v-if="ci.type === 'website'">
              <img v-if="ci.logo" :src="resolveAssetUrl(ci.logo)" class="contact-logo" alt="">
            </template>
            <!-- X 类型：黑圆底白X图标 + 名称 -->
            <template v-else-if="ci.type === 'x'">
              <span class="contact-icon contact-icon-x">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </span>
              <span class="contact-name">{{ ci.name || 'X' }}</span>
            </template>
            <!-- Telegram 类型：蓝圆底白飞机图标 + 名称 -->
            <template v-else-if="ci.type === 'telegram'">
              <span class="contact-icon contact-icon-tg">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">
                  <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
                </svg>
              </span>
              <span class="contact-name">{{ ci.name || 'Telegram' }}</span>
            </template>
          </span>
        </div>

        <div v-else-if="m.links" class="flex flex-wrap gap-40px mt-12px">
          <span
            v-for="(url, key) in m.links"
            :key="key"
            class="inline-flex items-center gap-14px text-12px py-6px px-10px rounded-6px cursor-pointer color-[--main-color]"
            style="border:1px solid var(--border-color);"
            @click="openBrowser(url)"
          >
            {{ key }}
          </span>
        </div>
        <p class="text-center text-12px mt-20px">
          <span class="text-[--primary-color]">{{ $t('contactEmail') }}</span>
          <a class="text-[--main-color]" href="mailto:sephana@ave.ai">Sephana@ave.ai</a>
        </p>
      </div>
    </template>
    <!-- footer  -->
    <div
      class="mt-4px pt-22px pb-90px"
      :class="locale === 'zh-cn' ? 'pl-68.82px pr-68.82px' : 'pl-42px pr-41.92px'"
      :style="[{ paddingLeft: locale === 'zh-cn' ? 'calc(68.82% / 375 * 100)' : 'calc(42% / 375 * 100)' }, { paddingRight: locale === 'zh-cn' ? 'calc(68.82% / 375 * 100)' : 'calc(42% / 375 * 100)' }]"
    >
      <img v-if="locale === 'zh-cn'" src="../assets/images/v8/footer-cn.svg" alt="" style="width: 100%;height: auto;">
      <img v-else src="../assets/images/v8/footer-en.svg" alt="" style="width: 100%;height: auto;">
    </div>
  </div>

  <div class="footer-box2">
    <div class="flex justify-end px-20px">
      <div class="w-40px h-40px flex items-center color-[--primary-color] justify-center rounded-50% cursor-pointer" @click="show = true">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="40" height="40" rx="20" fill="url(#paint0_linear_12932_2600)"/>
          <path d="M21.1667 10.1254C21.1667 9.45802 21.7267 8.91669 22.4174 8.91669C22.7265 8.91669 23.024 9.02752 23.2539 9.22702L31.2525 16.185C31.7659 16.6319 31.8079 17.396 31.3459 17.8919L31.3004 17.9385L23.2539 24.9397C23.0044 25.1546 22.6816 25.2652 22.3527 25.2485C22.0238 25.2318 21.714 25.089 21.4875 24.8499C21.2821 24.6307 21.1675 24.3418 21.1667 24.0414V21.1667C15.3719 21.645 10.5769 25.6525 8.93888 31.0355C8.53622 29.7118 8.33216 28.3358 8.33338 26.9522C8.33338 19.6139 13.98 13.5927 21.1667 13V10.1254Z" fill="white"/>
          <defs>
            <linearGradient id="paint0_linear_12932_2600" x1="-0.969574" y1="15.3676" x2="38.1532" y2="15.3676" gradientUnits="userSpaceOnUse">
              <stop stop-color="currentColor" />
              <stop offset="1" stop-color="currentColor" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  </div>

  <template v-if="isShowJoinBtn">
    <div class="footer-box flex justify-center">
      <van-button
        color="linear-gradient(90deg, var(--primary-color) -2.42%, var(--primary-color) 95.38%)"
        block
        size="large"
        style="color:#fff;font-weight: 600;max-width: 500px; border-radius: 8px;"
        @click.stop="_join"
      >
        {{ $t('joinNow') }}
      </van-button>
    </div>
  </template>

  <van-popup v-model:show="show" position="bottom" class="!bg-transparent" round>
    <div class="bg-#111! px-25px pt-44px pb-40px max-w-500px mx-auto">
      <div class="font-semibold text-16px leading-[100%] color-#fff mb-20px text-center">
        {{ $t('shareMsg') }}
      </div>
      <van-button
        block
        size="normal"
        class="mb-16px!"
        style="color:#fff;font-weight: 600;max-width: 500px;"
        color="linear-gradient(90deg, #F49308 -2.42%, #FFAF3D 95.38%)"
        @click.stop="shareMsg"
      >
        {{ $t('CopyLink') }}
      </van-button>
      <van-button
        color="#333"
        block
        style="color:#fff;font-weight: 600;max-width: 500px;" size="normal"
        @click.stop="show = false"
      >
        {{ $t('cancel') }}
      </van-button>
    </div>
  </van-popup>
</template>

<style scoped lang="scss">
.card {
  background: var(--card-bg, #111);
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--border-color, #383e46);
}

.card-title {
  font-size: 13px;
}

.module-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px !important;
  height: 16px !important;
  min-width: 16px;
  min-height:16px;
  max-width: 16px;
  max-height: 16px;
  flex-shrink: 0;
  overflow: hidden;
}

.rt-content :deep(img) {
  max-width: 100%;
  height: auto;
}

.rt-content :deep(p) {
  margin: 0 0 8px;
}

/* 联系我们链接项 */
.contact-grid {
  display: grid;
  grid-template-columns: auto 1fr 1fr;
  gap: 3%;
}

.contact-link-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0px 8px;
  border-radius: 4px;
  border: 1px solid var(--border-color, #383e46);
  cursor: pointer;
  color: var(--main-color, #fff);
  background: var(--border-color, #111);
  font-size: 14px;
  height: 40px;
  min-width: 0;
  overflow: hidden;

  &:active {
    opacity: 0.7;
  }
}

.contact-link-website {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  width: 40px;
  height: 40px;
  border-radius: 100%;
  background: var(--border-color, #111);
  border: 1px solid var(--border-color, #383e46);

  &:active {
    opacity: 0.7;
  }
}

.contact-logo {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.contact-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
}

.contact-icon-x {
  background: #000;
  border: 1px solid #333;
}

.contact-icon-tg {
  background: #2AABEE;
}

.contact-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.box-border {
  border: 1px solid var(--border-color, #383e46);
  border-radius: 12px;
}

.home-container {
  position: relative;
  max-width: 500px;
  margin: 0 auto;
  background: var(--bg-color, #111);
  min-height: 100vh;
  overflow: hidden;

  .rank-list {
    border-collapse: collapse;
    font-weight: 400;
    border: none;

    th, td {
      padding: 5px 1px;
      padding-left: 0;
      margin: 0;
      border: none;
      text-align: left;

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
      font-weight: 400;
      font-size: 12px;
      background-color: transparent;
      height: 30px;
      color: #828E9D;
      padding-top: 20px;
    }

    td {
      padding-top: 8px;
      padding-bottom: 8px;
      padding-left: 0;
      padding-right: calc(8% / 305 * 100);
      min-height: 48px;
      color: var(--main-color, #fff);
    }

    tr {
      display: table;
      width: 100%;
      table-layout: fixed;
    }

    tbody {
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
          background-color: var(--primary-color, #F49308);
          color: #000;
          font-family: 'Anton', sans-serif;
        }

        &:nth-child(2n - 1) td {
          background: rgba(255, 255, 255, 0.02);
        }
      }
    }
  }
}

main {
  background: var(--bg-color, #111);
}

.footer-box {
  margin: 0 auto;
  background: var(--bg-color, #111);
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
  -webkit-user-drag: none;
  user-select: none;
  -moz-user-select: none;
  -webkit-user-select: none;
  -ms-user-select: none;
}
.footer-box2 {
  position: fixed;
  z-index: 1;
  bottom: 340px;
  left: 50%;
  transform: translateX(-50%);
  margin: 0 auto;
  width: 100%;
  max-width: 500px;
  --van-button-default-font-size: 24px;
  --van-button-large-height: 46px;
}
</style>

<style lang="scss">
/* v-html 注入的 SVG 不受 scoped 约束，需全局样式强制尺寸统一 */
.module-icon svg {
  width: 20px !important;
  height: 20px !important;
  display: block;
}
</style>
