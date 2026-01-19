import axios from 'axios'
import isBase64 from 'is-base64'
import { isJSON } from '~/utils/utils.js'

let service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API, // api的base_url
  timeout: 8000, // request timeout
})

// 请求拦截器
service.interceptors.request.use(config => {
  return config
}, error => {
  return Promise.reject(error)
})

// response interceptor
service.interceptors.response.use(
  response => {
    const data = response.data
    if (data?.status === 0) {
      return Promise.reject(data?.msg)
    }
    if (data?.data_type === 1 && typeof(data?.data) === 'string' && data?.data && isJSON(data?.data)) {
      return JSON.parse(data?.data)
    }
    if ((data?.data_type === 2  || data?.data_type === 3) && data?.encode_data && typeof(data?.encode_data) === 'string' && isBase64(data?.encode_data)) {
      return JSON.parse(window.decodeURIComponent(window.atob(data?.encode_data).replace(/\+/g, ' ')))
    }
    if (typeof(data) === 'string' && isBase64(data)) {
      return JSON.parse(window.decodeURIComponent(window.atob(data).replace(/\+/g, ' ')))
    }
    if (data?.status === 1 && data?.data) {
      return data?.data
    }
    return data
  },
  error => {
    return Promise.reject(error?.message || error)
  }
)

// get server time
export function getServerTime(baseURL: string): Promise<number> {
  let pre = Date.now()
  return service({
    baseURL,
    method: 'get',
    url: '/v1api/v2/settings/serverTime'
  }).then(res => {
    return Promise.resolve(Date.now() - pre)
  })
}


export function getApiDomainAndSave() {
  if (localStorage.getItem('apiDomain')) {
    let { time } = JSON.parse(localStorage.getItem('apiDomain') as string)
    if (Date.now() - time < 1000 * 60 * 60) {
      return
    }
  }
  return service({
    baseURL: import.meta.env.VITE_APP_BASE_API,
    timeout: 80000,
    headers: {
      'ave-platform': 'h5'
    },
    method: 'get',
    url: '/v1api/v2/helper/avedexSource/apidomainlist'
  }).then(async (res) => {
    let list = JSON.parse(window.decodeURIComponent(window.atob(res as any).replace(/\+/g, ' ')))
    localStorage.setItem('apiList', JSON.stringify(list))
    let result = await Promise.allSettled(list.map((i: string) => {
      return getServerTime(i)
    }))
    let result1 = result.map((i, k) => {
      return {
       ...i,
       baseUrl: list?.[k]
      }
    })?.filter?.(i => i.status === 'fulfilled')?.slice(0).sort((a, b) => {
      return a?.value - b?.value
    })
    let bestDomain = result1[0]?.baseUrl as string
    if (bestDomain) {
      localStorage.setItem('apiDomain', JSON.stringify({
        domain: bestDomain,
        time: Date.now()
      }))
    }
  }).catch(async err => {
    console.log(err)
    let list = localStorage.getItem('apiList') ? JSON.parse(localStorage.getItem('apiList') as string) : []
    if (list.length > 0) {
      let result = await Promise.allSettled(list.map((i: string) => {
        return getServerTime(i)
      }))
      let result1 = result.map((i, k) => {
        return {
         ...i,
         baseUrl: list?.[k]
        }
      })?.filter?.(i => i.status === 'fulfilled')?.slice(0).sort((a, b) => {
        return a?.value - b?.value
      })
      let bestDomain = result1[0]?.baseUrl
      if (bestDomain) {
        localStorage.setItem('apiDomain', JSON.stringify({
          domain: bestDomain,
          time: Date.now()
        }))
      }
    }
  })
}

export function getBestApiDomain () {
  // return 'https://0ftrfsdb.xyz'
  // if (import.meta.env.VITE_APP_BASE_API === 'https://0ftrfsdb.xyz') {
  //   return 'https://0ftrfsdb.xyz'
  // }
  // let apiDomain = localStorage.getItem('apiDomain')
  // if (apiDomain && isJSON(apiDomain)) {
  //   return JSON.parse(apiDomain)?.domain
  // }
  return import.meta.env.VITE_APP_BASE_API
}

