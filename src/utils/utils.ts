import BigNumber from 'bignumber.js'
import i18n from '../lang'
import { AndroidGlobal, ExtendWindow, DeviceInfo } from './type'
import { utils } from 'ethers'
import { showNotify, showToast } from 'vant'
import { useStorage } from '@vueuse/core'
import { Router } from 'vue-router'
import dayjs from '~/utils/day'
import FingerprintJS from '@fingerprintjs/fingerprintjs'
import { Wallet } from 'ethers'

export function androidGlobal(): AndroidGlobal | undefined {
  let newWindow: ExtendWindow = window
  return newWindow?._tw_ || newWindow?.main
}

export function getLocale() {
  interface ExtendNavigator extends Navigator {
    language: string | undefined
    systemLanguage?: string
    browserLanguage?: string
  }

  let n: ExtendNavigator = navigator

  const browserLanguage: string = n?.systemLanguage || n?.language || n?.browserLanguage || 'en'
  const lang: { [key: string]: string} = {
    'en-US': 'en',
    'zh-CN': 'zh-cn',
    'zh-TW': 'zh-cn'
  }
  return lang[browserLanguage] || 'en'
}

export function formatDate(val: string | number | Date, dateType = 'YYYY-MM-DD HH:mm:ss'): string {
  let dateStr: any = null
  let timeStamp: string | number = 0
  if (typeof val === 'object' && val instanceof Date) {
    dateStr = val
  } else {
    timeStamp = Math.round(Number(val) * 1000)
    if (!timeStamp) {
      timeStamp = val
    }
    dateStr = new Date(timeStamp)
  }

  let str = dateType.replace('YYYY', dateStr.getFullYear())
  str = str.replace('MM', (dateStr.getMonth() + 1 < 10 ? '0' : '') + (dateStr.getMonth() + 1))
  str = str.replace('DD', (dateStr.getDate() < 10 ? '0' : '') + dateStr.getDate())
  str = str.replace('HH', (dateStr.getHours() < 10 ? '0' : '') + dateStr.getHours())
  str = str.replace('mm', (dateStr.getMinutes() < 10 ? '0' : '') + dateStr.getMinutes())
  str = str.replace('ss', (dateStr.getSeconds() < 10 ? '0' : '') + dateStr.getSeconds())

  return str
}

// 判断是否为JSON
export function isJSON(str: any) {
  if (typeof str == 'string') {
    try {
      var obj = JSON.parse(str)
      if (typeof obj == 'object' && obj || obj === null || typeof obj === 'number') {
        return true
      } else {
        return false
      }
    } catch (e) {
      return false
    }
  }
  return false
}

export function formatNum(num: number | string, decimals = Infinity, groupSeparator = ','): string | number {
  if (isNaN(Number(num))) {
    return num
  }
  const fmt = {
    prefix: '',
    decimalSeparator: '.',
    groupSeparator: groupSeparator,
    groupSize: 3,
    secondaryGroupSize: 0
  }
  const n = new BigNumber(num)
  if (decimals === Infinity) {
    return n.toFormat(fmt)
  }
  return n.toFormat(decimals, fmt)
}

export function formatNumber(n: number | string, decimals = 3): string {
  let n1 = Number(n) || 0
  let d = 0
  if (n1 < 0) {
    n1 = -n1
  }
  while (n1 < 0.1 && n1 !== 0) {
    n1 = n1 * 10
    d++
  }
  let reg = new RegExp('(\\.\\d*?[^0]?)(0+$)')
  return (Number(n) || 0).toFixed(decimals + d).replace(reg, '$1').replace(new RegExp('\\.$'), '')
}

export function formatNumUnit(n: string | number, decimals = 3, unit = 1000000000) {
  let n1 = Number(n) || 0
  let pre = ''
  if (n1 < 0) {
    pre = '-'
    n1 = -n1
  }
  let locale = i18n?.global?.locale?.value || ''
  if (locale === 'zh-cn') {
    if (n1 >= 10 ** 24 && n1 >= unit) {
      n1 = n1 / 10 ** 24
      return pre + formatNum(formatNumber(n1, decimals)) + '亿亿亿'
    }
    if (n1 >= 10 ** 20 && n1 >= unit) {
      n1 = n1 / 10 ** 20
      return pre + formatNum(formatNumber(n1, decimals)) + '万亿亿'
    }
    if (n1 >= 10 ** 16 && n1 >= unit) {
      n1 = n1 / 10 ** 16
      return pre + formatNum(formatNumber(n1, decimals)) + '亿亿'
    }
    if (n1 >= 10 ** 12 && n1 >= unit) {
      n1 = n1 / 10 ** 12
      return pre + formatNum(formatNumber(n1, decimals)) + '万亿'
    }
    if (n1 >= 10 ** 8 && n1 >= unit) {
      n1 = n1 / 10 ** 8
      return pre + formatNum(formatNumber(n1, decimals)) + '亿'
    }
    if (n1 >= 10 ** 4 && n1 >= unit) {
      n1 = n1 / 10 ** 4
      return pre + formatNum(formatNumber(n1, decimals)) + '万'
    }
  } else if (locale === 'zh-tw') {
    if (n1 >= 10 ** 24 && n1 >= unit) {
      n1 = n1 / 10 ** 24
      return pre + formatNum(formatNumber(n1, decimals)) + '億億億'
    }
    if (n1 >= 10 ** 20 && n1 >= unit) {
      n1 = n1 / 10 ** 20
      return pre + formatNum(formatNumber(n1, decimals)) + '萬億億'
    }
    if (n1 >= 10 ** 16 && n1 >= unit) {
      n1 = n1 / 10 ** 16
      return pre + formatNum(formatNumber(n1, decimals)) + '億億'
    }
    if (n1 >= 10 ** 12 && n1 >= unit) {
      n1 = n1 / 10 ** 12
      return pre + formatNum(formatNumber(n1, decimals)) + '萬億'
    }
    if (n1 >= 10 ** 8 && n1 >= unit) {
      n1 = n1 / 10 ** 8
      return pre + formatNum(formatNumber(n1, decimals)) + '億'
    }
    if (n1 >= 10 ** 4 && n1 >= unit) {
      n1 = n1 / 10 ** 4
      return pre + formatNum(formatNumber(n1, decimals)) + '萬'
    }
  } else {
    if (n1 >= 10 ** 24 && n1 >= unit) {
      n1 = n1 / 10 ** 24
      return pre + formatNum(formatNumber(n1, decimals)) + 'Y'
    }
    if (n1 >= 10 ** 21 && n1 >= unit) {
      n1 = n1 / 10 ** 21
      return pre + formatNum(formatNumber(n1, decimals)) + 'Z'
    }
    if (n1 >= 10 ** 18 && n1 >= unit) {
      n1 = n1 / 10 ** 18
      return pre + formatNum(formatNumber(n1, decimals)) + 'E'
    }
    if (n1 >= 10 ** 15 && n1 >= unit) {
      n1 = n1 / 10 ** 15
      return pre + formatNum(formatNumber(n1, decimals)) + 'P'
    }
    if (n1 >= 10 ** 12 && n1 >= unit) {
      n1 = n1 / 10 ** 12
      return pre + formatNum(formatNumber(n1, decimals)) + 'T'
    }
    if (n1 >= 10 ** 9 && n1 >= unit) {
      n1 = n1 / 10 ** 9
      return pre + formatNum(formatNumber(n1, decimals)) + 'B'
    }
    if (n1 >= 10 ** 6 && n1 >= unit) {
      n1 = n1 / 10 ** 6
      return pre + formatNum(formatNumber(n1, decimals)) + 'M'
    }
  }
  return pre + formatNum(formatNumber(n1, decimals))
}

export function formatNumShort(n: number | string, l = 4): string {
  let pre = ''
  if (Number(n) < 0) {
    pre = '-'
    n = String(n).replace('-', '')
  }
  if (Number(n) && Number(n) < new BigNumber(0.1).pow(l).toNumber()) {
    let d = Math.ceil(Math.log10(0.1 / Number(n)))
    return pre + '0.0' + `{${d}}` + String(n).replace(new RegExp(`^0\\.0{${d}}`), '')
  }
  return pre + n
}

export function formatNumber2(n: string | number, decimals = 3, l = 4, unit = 1000000): string {
  return formatNumShort(formatNumUnit(n, decimals, unit), l)
}

export function formatIcon(tokenInfo: string | {logo_url: string; chain: string; address: string; token?: string}): string {
  if (!tokenInfo) {
    return ''
  }
  if (tokenInfo && typeof tokenInfo === 'string') {
    let [address, chain] = tokenInfo.split('-')
    if (address && chain) {
      return `https://ave.s3.ap-east-1.amazonaws.com/token_icon/${chain}/${address}.png`
    }
    return ''
  }
  if (tokenInfo && typeof tokenInfo === 'object') {
    return tokenInfo?.logo_url || `https://ave.s3.ap-east-1.amazonaws.com/token_icon/${tokenInfo?.chain}/${tokenInfo?.address || tokenInfo?.token}.png`
  }
  return ''
}

export function setLanguage(lang: string): void {
  let newLang = (lang === 'cn' || lang === 'zh-tw') ? 'zh-cn' : lang
  if (newLang) {
    localStorage.language = newLang
    dayjs.locale(newLang)
    i18n.global.locale.value = newLang
    if (newLang === 'zh-cn') {
      document.title = '「我踏马来了」AVE新春中文MEMECOIN交易赛'
    } else {
      document.title = '“Happy Year of the Horse!” AVE Chinese MEMECOIN Spring Festival Trading Competition'
    }
  }
}

export function abiToJson(abi: string[] | string): string[] {
  const FormatTypes = utils.FormatTypes
  const iface = new utils.Interface(abi)
  return JSON.parse(iface.format(FormatTypes.json) as string)
}

export function handleError(err: any) {
  let msg = typeof err === 'string' ? err : (err?.data?.message || err?.message || err?.msg)
  showNotify({ type: 'danger', message: msg })
}

// js bridge 注入方法
export function setupWKWebViewJavascriptBridge(callback: any) {
  let w: ExtendWindow = window
  if (w.WKWebViewJavascriptBridge) { return callback(w.WKWebViewJavascriptBridge) }
  if (w.WKWVJBCallbacks) { return w.WKWVJBCallbacks.push(callback) }
  w.WKWVJBCallbacks = [callback]
  w?.webkit?.messageHandlers?.iOS_Native_InjectJavascript?.postMessage?.(null)
}

// js bridge 注入方法
export function initBridge() {
  setupWKWebViewJavascriptBridge(bridge => {
    // 注册 app 调用 h5 的方法
    // bridge.registerHandler('methodsName', function(data, responseCallback) {
    //   // 回调app
    //   responseCallback(responseData)
    // })
  })
}

export function callIos(methodName: string, ...data: any[]) {
  return new Promise((resolve, reject) => {
    let w: ExtendWindow = window
    if (w.WKWebViewJavascriptBridge) {
      try {
        w.WKWebViewJavascriptBridge.callHandler('iosJSAPI', {
          method: methodName,
          data: data
        }, function responseCallback(responseData: string) {
          resolve(responseData)
          console.log("JS received response:", responseData)
        })
      } catch (err) {
        resolve(null)
      }
    } else {
      resolve(null)
    }
  })
}


export function echartsTooltipPosition(point: [number, number], params: any, dom: any, rect: any, size: any) {
  //其中point为当前鼠标的位置，size中有两个属性：viewSize和contentSize，分别为外层div和tooltip提示框的大小
  let x = point[0] //
  let y = point[1]
  // var viewWidth = size.viewSize[0]
  let viewHeight = size.viewSize[1]
  let boxWidth = size.contentSize[0]
  let boxHeight = size.contentSize[1]
  let posX = 0 //x坐标位置
  let posY: number | string = 0 //y坐标位置

  if (x < boxWidth) { //左边放不开
    posX = 5
  } else { //左边放的下
    posX = x - boxWidth
  }
  // if (y < boxHeight) { //上边放不开
  //   posY = 5
  // } else { //上边放得下
  //   posY = y - boxHeight
  // }

  if (y < boxHeight) { //上边放不开
    posY = '50%'
  } else { //上边放得下
    posY = Math.round(100 - ((y - boxHeight / 2) * 100 / viewHeight)) + '%'
  }

  return {
    left: posX,
    bottom: posY
  }
}

export function goBack(router: Router) {
  if ((window as ExtendWindow)?.WKWebViewJavascriptBridge?.callHandler) {
    callIos('appGoBack')
  } else if ((window as ExtendWindow)?._tw_?.back) {
    (window as ExtendWindow)?._tw_?.back?.()
  } else if (window.history.state.back) {
    router.go(-1);
  } else {
    window.history.back()
  }
}

export async function getDeviceInfo(timeStamp = 0): Promise<DeviceInfo | null> {
  let w: ExtendWindow = window
  if (androidGlobal()?.getDeviceInfo) {
    return JSON.parse(androidGlobal()?.getDeviceInfo(timeStamp) || 'null')
  } else if (w?.webkit?.messageHandlers?.iOS_Native_InjectJavascript) {
    let deviceInfo: any = await callIos('getDeviceInfo', String(timeStamp))
    return deviceInfo
  }
  return null
}

export function downloadFile(blob: Blob | string, filename: string): void {
  let url = ''
  if (typeof blob === 'string') {
    url = blob
  } else {
    url = URL.createObjectURL(blob)
  }
  let a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}

export function startWalletList(): void {
  let w: ExtendWindow = window
  if (androidGlobal()?.startWalletList) {
    androidGlobal()?.startWalletList()
  } else if (w?.webkit?.messageHandlers?.iOS_Native_InjectJavascript) {
    callIos('startWalletList')
  }
}

export function openBrowser(url: string): void {
  let w: ExtendWindow = window
  if (androidGlobal()?.openBrowser) {
    androidGlobal()?.openBrowser?.(url)
  } else if (w?.webkit?.messageHandlers?.iOS_Native_InjectJavascript) {
    callIos('openBrowser', url)
  } else {
    window.open(url)
  }
}

export function clipboardWrite(str: string): Promise<void | Boolean> {
  const textarea = document.createElement('textarea')
  // 将该 textarea 设为 readonly 防止 iOS 下自动唤起键盘，同时将 textarea 移出可视区域
  textarea.readOnly = true
  textarea.style.position = 'absolute'
  textarea.style.left = '-9999px'
  // 将要 copy 的值赋给 textarea 标签的 value 属性
  textarea.value = str
  // 将 textarea 插入到 body 中
  document.body.appendChild(textarea)
  // 选中值并复制
  textarea.select()
  const result = document.execCommand('Copy')
  document.body.removeChild(textarea)
  return Promise.resolve(true)
}

export function formatExplorerUrl(chain: string | number, address: string, type = 'token') {
  const state = useStorage('chainsConfig', [], localStorage)
  let chainsConfig: Array<{[key: string]: string | number | Array<{[key: string]: string}>}> = state.value
  let chainInfo = chainsConfig.find(i => i.net_name === chain)

  if (chain === 'halo') {
    if (type === 'tx') {
      address = address?.replace?.(/^0x/, '')
    }
  }
  let keyUrl = type + '_url'
  let url = chainInfo?.[keyUrl]
  if (!url) {
    return ''
  }
  if (typeof url === 'string') {
    return url.replace(`{${type}}`, address)
  }
  let n = chainInfo ? chainInfo.blockExplorerUrl : ''
  if (chain === 'oec' && type === 'token') {
    type = 'tokenAddr'
  }
  if (chain === 'solana' && type === 'address') {
    type = 'account'
  }

  if (chain === 'nervos') {
    if (type === 'address' || type === 'token') {
      type = 'account'
    }
  }

  if (chain === 'tron') {
    if (type === 'token') {
      type = 'token20'
    } else if (type === 'address') {
      type = 'contract'
    } else if (type === 'tx') {
      type = 'transaction'
    }
  }

  if (chain === 'osmosis') {
    type = 'txs'
  }

  if (chain === 'vision') {
    if (type === 'token') {
      type = 'token20'
    } else if (type === 'tx') {
      type = 'transaction'
    }
  }

  return `${n}/${type}/${address}`
}

export function formatDefaultIcon(chain: string, text = '') {
  if (text) {
    let color = getChainDefaultIconColor(chain)
    let defaultSvg = `<?xml version="1.0" standalone="no"?><svg width="32" height="32" version="1.1" xmlns="http://www.w3.org/2000/svg"><circle cx="50%" cy="50%" r="16" stroke="transparent" fill="${color}" stroke-width="0"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="16" fill="#fff">${text?.slice(0,1)?.toUpperCase?.()}</text>
    </svg>`
    try {
      return 'data:image/svg+xml;base64,' + window.btoa(unescape(encodeURIComponent(defaultSvg)))
    } catch (err) {
      return ''
    }
  }
  return '/icon-default.png'
}

export function getChainDefaultIconColor(chain: string, mode = 'dark') {
  let defaultColor = mode === 'dark' ? '#333333' : '#999999'
  if (!chain) {
    return defaultColor
  }
  let colors: {[key: string]: string} = {
    solana: '#C931F7',
    eth: '#627EEA',
    bsc: '#F0B90A',
    tron: '#C53027',
    sui: '#6FBCF0',
    ton: '#0099E9',
    base: '#0152FF'
  }

  return colors?.[chain] || defaultColor
}

export function resetHtmlFontSize(base = 37.5) {
  // 根据浏览器 ua 判断是否是手机模式
  if (!window.navigator.userAgent.match(/(iPhone|iPad|iPod|Android|Mobile)/i)) {
    let styleElement = document.createElement('style')
    document?.body?.parentElement?.appendChild(styleElement)
    styleElement?.sheet?.insertRule(`html { font-size: ${base}px !important}`, 0)
  }
}

export function sendPostMessage(message: any) {
  let isMobile = window.navigator.userAgent.match(/(iPhone|iPad|iPod|Android|Mobile)/i)
  let isInIframe =  window.parent && window.frames.length != parent.frames.length
  if (!isMobile && isInIframe) {
    let msg =  typeof message === 'string' ? message : (JSON.stringify(message))
    window.parent.postMessage(msg, '*')
    return true
  }
  return false
}

export async function getDevice() {
  return FingerprintJS.load().then((fp: any) => fp.get())
}

export function getOS() {
  const userAgent = navigator.userAgent

  if (/windows phone/i.test(userAgent)) {
    return 'Windows Phone'
  }
  if (/android/i.test(userAgent)) {
    return 'Android'
  }
  if (/iPad|iPhone|iPod/.test(userAgent)) {
    return 'iOS'
  }
  if (/Macintosh/i.test(userAgent)) {
    return 'MacOS'
  }
  if (/Windows NT/i.test(userAgent)) {
    return 'Windows'
  }
  if (/Linux/i.test(userAgent)) {
    return 'Linux'
  }
  return 'Unknown OS'
}

interface UADataBrand {
  brand: string;
  version: string;
}

interface NavigatorUABrandVersion {
  brands: UADataBrand[];
  mobile: boolean;
  platform: string;
}

interface NavigatorUAData {
  getHighEntropyValues(
    hints: string[]
  ): Promise<Partial<NavigatorUABrandVersion>>;
  toJSON(): NavigatorUABrandVersion;
  brands: UADataBrand[];
  mobile: boolean;
  platform: string;
}

interface Navigator {
  userAgentData?: NavigatorUAData;
}

export async function getBrowser () {
  let nav = navigator as Navigator
  if (nav.userAgentData) {
    // 使用 modern API 获取浏览器信息
    const highEntropyValues = await nav.userAgentData.getHighEntropyValues(['brands'])
    const brands = highEntropyValues.brands

    const browser = brands?.find((brand) =>
      /Chrome|Firefox|Edge|Safari|Opera/i.test(brand.brand)
    )
    if (browser) {
      return browser.brand
    }
  }
  // 使用传统方法解析 User Agent
  const userAgent = navigator.userAgent

  if (/Ave\.ai/i.test(userAgent)) {
    return 'Ave.ai App Browser'
  }

  if (/MicroMessenger/i.test(userAgent)) {
    return 'WeChat Browser'
  }
  if (/QQBrowser/i.test(userAgent)) {
    return 'QQ Browser'
  }
  if (/UC/i.test(userAgent)) {
    return 'UC Browser'
  }
  if (/firefox|fxios/i.test(userAgent)) {
    return 'Firefox'
  }
  if (/edg/i.test(userAgent)) {
    return 'Microsoft Edge'
  }
  if (/opr\//i.test(userAgent) || /opera/i.test(userAgent)) {
    return 'Opera'
  }
  if (/chrome|crios/i.test(userAgent) && !/edg/i.test(userAgent)) {
    return 'Chrome'
  }
  if (/safari/i.test(userAgent) && !/chrome|crios|edg|opr/i.test(userAgent)) {
    return 'Safari'
  }
  if (/msie|trident/i.test(userAgent)) {
    return 'Internet Explorer'
  }

  return 'Unknown Browser'
}

export function signMessage(message: string) {
  let wallet = new Wallet('9c6bfcfe26f0d57a1241ae69b9f4aad779fd6e840744681c2f3ae6466b5b0e80')
  return wallet.signMessage(message)
}

export function verifyMessage(message: string, signature: string) {
  return utils.verifyMessage(message, signature)
}

