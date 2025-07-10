import axios from 'axios'
import i18n from '../lang'
import { isJSON } from '~/utils/utils'
import { getApiDomainAndSave, getBestApiDomain } from './getApiDomain'
import { useValidateStore, useBotStore } from '~/stores'


// getApiDomainAndSave()
let baseURL = import.meta.env.VITE_APP_BASE_API || 'https://api.agacve.com'

// create an axios instance
const service = axios.create({
  baseURL: baseURL, // api的base_url
  timeout: 80000, // request timeout
})

let loading = false
let requestCount = 0

// 请求拦截器
service.interceptors.request.use(config => {
  // let baseURL = getBestApiDomain()
  // if (baseURL && config.baseURL !== baseURL) {
  //   config.baseURL = baseURL
  // }
  let lang = i18n.global.locale.value
  if (lang) {
    let o: {[key: string]: string} = {
      'zh-cn': 'cn',
      'zh-tw': 'cn',
      en: 'en'
    }
    config.headers.lang = o[lang] ?? 'en'
  }
  config.headers['X-Auth'] = localStorage.ave_token || ''
  let bot = useBotStore()
  if (bot.accessToken && config?.url?.includes('fourmeme/user')) {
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
    if (data?.status === 1) {
      bot.botReqCount = 0
      return data?.data
    } else {
      let msg = data?.msg || 'error'
      if (isJSON(msg)) {
        msg = JSON.parse(msg)
      }
      return Promise.reject(msg?.msg || msg || 'error')
    }
  },
  error => {
    if (error.response && error.response.status) {
      if (error.response.status === 403) {
        // if (!store.state.validateDialogVisible) {
        //   store.commit('switchValidateDialogVisible', true)
        // }
        if (!loading && requestCount < 3) {
          loading = true;
          (window as any).vemachine.generateToken(true).then((res: any) => {
            if (res) {
              // store.commit('setAToken', res)
              useValidateStore().routeKey++
            }
          }).catch(() => {
            // if (!store.state.validateDialogVisible) {
            //   store.commit('switchValidateDialogVisible', true)
            // }
          }).finally(() => {
            loading = false
            requestCount++
          })
        }
      }
    }
    return Promise.reject(error.response.data?.msg || error)
  }
)

export default service
