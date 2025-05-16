import { defineStore } from 'pinia'
import { bot_login, bot_refreshAccessToken } from '../api'
import { jwtDecode } from 'jwt-decode'

let Timer_refresh: null | ReturnType<typeof setTimeout> = null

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

export const useBotStore = defineStore('bot', {
  state: () => {
    let queryString = location.search
    let params = new URLSearchParams(queryString)
    let accessToken = (params.get('acc') || '') as string
    let refreshToken = (params.get('ref') || '') as string
    let isBot = (params.get('bot') || '') as string
    let wallet = (params.get('wallet') || '') as string
    if (isBot === 'no') {
      sessionStorage.bot_accessToken = ''
      sessionStorage.bot_refreshToken = ''
    } else {
      if (accessToken) {
        sessionStorage.bot_accessToken = accessToken
      }
      if (refreshToken) {
        sessionStorage.bot_refreshToken = refreshToken
      }
    }


    if ((window as WebviewWindow)?.bot_wallet?.access_token) {
      sessionStorage.bot_accessToken = (window as WebviewWindow)?.bot_wallet?.access_token
    }

    if ((window as WebviewWindow)?.bot_wallet?.refresh_token) {
      sessionStorage.bot_refreshToken = (window as WebviewWindow)?.bot_wallet?.refresh_token
    }

    if ((window as WebviewWindow)?.bot_wallet?.wallet) {
      sessionStorage.de_wallet = (window as WebviewWindow)?.bot_wallet?.wallet
    }

    if ((window as WebviewWindow)?.bot_wallet?.chain) {
      sessionStorage.de_chain = (window as WebviewWindow)?.bot_wallet?.chain
    }

    return {
      queryWallet: {
        isBot: isBot === 'no' ? false: true,
        wallet: wallet || ''
      },
      evmAddress: '',
      walletName: '',
      accessToken: sessionStorage.bot_accessToken || '',
      refreshToken: sessionStorage.bot_refreshToken || '',
      refreshing: false,
      refreshTime: 0,
      botReqCount: 0,
      DeWallet: {
        address: sessionStorage.de_wallet || '',
        chain: sessionStorage.de_chain || '',
      }
    }
  },
  actions: {
    async init() {
      await new Promise((resolve) => setTimeout(resolve, 500))
      if ((window as WebviewWindow)?.bot_wallet?.access_token) {
        sessionStorage.bot_accessToken = (window as WebviewWindow)?.bot_wallet?.access_token
        this.accessToken = sessionStorage.bot_accessToken
      }

      if ((window as WebviewWindow)?.bot_wallet?.refresh_token) {
        sessionStorage.bot_refreshToken = (window as WebviewWindow)?.bot_wallet?.refresh_token
        this.refreshToken = sessionStorage.bot_refreshToken
      }

      if ((window as WebviewWindow)?.bot_wallet?.wallet) {
        sessionStorage.de_wallet = (window as WebviewWindow)?.bot_wallet?.wallet
        this.DeWallet.address = sessionStorage.de_wallet
      }

      if ((window as WebviewWindow)?.bot_wallet?.chain) {
        sessionStorage.de_chain = (window as WebviewWindow)?.bot_wallet?.chain
        this.DeWallet.chain = sessionStorage.de_chain
      }
      return true
    },
    setAccessToken(accessToken: string) {
      this.accessToken = accessToken
      sessionStorage.bot_accessToken = accessToken
      // setCookie('accessToken',accessToken,30)

    },
    setRefreshToken(refreshToken: string) {
      this.refreshToken = refreshToken
      sessionStorage.bot_refreshToken = refreshToken
      // setCookie('refreshToken',refreshToken,30)
    },
    loginBot(data: any): void {
      bot_login(data).then((res) => {
        this.evmAddress = res.evmAddress || ''
        this.walletName = res.walletName || ''
      })
    },
    bot_logout() {
      this.setAccessToken('')
      this.setRefreshToken('')
    },
    async bot_refreshAccessToken(type1 = 'acc') {
      let type = type1
      if (!this.refreshToken) {
        return
      }
      // 判断 refreshToken 过期时间
      let exp_ref = jwtDecode(this.refreshToken)?.exp
      if (!exp_ref) {
        return
      }
      let offset_ref = exp_ref * 1000 - Date.now() - 7 * 24 * 3600 * 1000
      if (offset_ref < 0) {
        type = 'ref'
      }
      if (this.accessToken && type === 'acc') {
         // 判断 accessToken 过期时间
        let exp_acc = jwtDecode(this.accessToken)?.exp || 0
        let offset_acc = exp_acc * 1000 - Date.now() - 10 * 60 * 1000
        if (offset_acc > 0) {
          await new Promise(resolve => {
            Timer_refresh = setTimeout(resolve, offset_acc)
          })
        }
      }
      if (Date.now() - this.refreshTime < 10 * 60 * 1000) {
        await new Promise(resolve => {
          Timer_refresh = setTimeout(resolve, 10 * 60 * 1000)
        })
      }
      this.refreshTime = Date.now()
      this.refreshing = true
      bot_refreshAccessToken(type).then(async res => {
        this.setAccessToken(res?.accessToken)
        if (res?.refreshToken) {
          this.setRefreshToken(res?.refreshToken)
        }
        setTimeout(() => {
          this.refreshing = false
        }, 1000)
        if (Timer_refresh) {
          clearTimeout(Timer_refresh)
          Timer_refresh = null
        }
        await new Promise(resolve => {
          Timer_refresh = setTimeout(resolve, 20 * 60 * 1000)
        })
        this.bot_refreshAccessToken()
      }).catch(err => {
        setTimeout(() => {
          this.refreshing = false
        }, 1000)
        if (Timer_refresh) {
          clearTimeout(Timer_refresh)
          Timer_refresh = null
        }
        this.bot_refreshAccessToken()
      })
    },
    setDeWallet(data: {address: string; chain: string}) {
      if (!(data.address && data.chain)) {
        return
      }
      this.DeWallet = {
        ...data
      }
      sessionStorage.de_wallet = data.address
      sessionStorage.de_chain = data.chain
    }
  }
})

