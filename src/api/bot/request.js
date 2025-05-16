import axios from 'axios'
import isBase64 from 'is-base64'
// import router from '@/router'
import { getApiDomainAndSave, getBestApiDomain } from '../getApiDomain'
import { useValidateStore, useBotStore } from '~/stores'
import { isJSON } from '~/utils/utils'

let baseURL = getBestApiDomain() + '/botapi'

// create an axios instance
const service = axios.create({
  baseURL: baseURL, // api的base_url
  timeout: 80000, // request timeout
})

// 请求拦截器
service.interceptors.request.use(async config => {
  let baseURL = getBestApiDomain() + '/botapi'
  if (baseURL && config.baseURL !== baseURL) {
    config.baseURL = baseURL
  }
  const lang = localStorage.language || 'en';
  config.headers.lang = (lang == 'zh-cn' || lang == 'zh-tw') ? 'cn' : 'en';
  let bot = useBotStore()
  if (config?.url?.includes('refreshNewToken') && bot.refreshToken) {
    config.headers.Authorization = `Bearer ${bot.refreshToken}`
  } else if (!config?.url?.includes('login') && bot.accessToken) {
    config.headers.Authorization = `Bearer ${bot.accessToken}`
  }
  return config
}, error => {
  return Promise.reject(error)
})

// response interceptor
service.interceptors.response.use(
  response => {
    const data = response.data
    let bot = useBotStore()
    if (data?.status === 0) {
      bot.botReqCount = 0
      return data?.data
    } else {
      let msg = data?.msg || 'error'
      if (isJSON(msg)) {
        msg = JSON.parse(msg)
      }
      return Promise.reject(msg?.msg || msg || 'error')
    }
    // return data
  },
  error => {
    if (error.response && error.response.status) {
      if (error.response.status === 401) {
        let bot = useBotStore()
        if (!bot.refreshing) {
          let type = error?.config?.url?.includes('refreshNewToken') ? 'ref' : 'acc'
          bot.botReqCount++
          if (bot.botReqCount < 6) {
            bot.bot_refreshAccessToken(type)
          } else {
            bot.bot_logout()
          }
        } else if (error.response?.config?.url?.includes?.('refreshNewToken')) {
          bot.bot_logout()
        }
      }
    }
    return Promise.reject(error)
  }
)

export default service
