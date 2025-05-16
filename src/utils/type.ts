export interface MetaMaskEthereumProvider {
  isMetaMask?: boolean
  isConnected?: boolean
  host?: string;
  path?: string;
  sendAsync?: (request: { method: string, params?: Array<any> }, callback: (error: any, response: any) => void) => void
  send?: (request: { method: string, params?: Array<any> }, callback: (error: any, response: any) => void) => void
  request?: (args: { method: string; params?: unknown[] | object }) => Promise<unknown>
  once(eventName: string | symbol, listener: (...args: any[]) => void): this
  on(eventName: string | symbol, listener: (...args: any[]) => void): this
  off(eventName: string | symbol, listener: (...args: any[]) => void): this
  addListener(eventName: string | symbol, listener: (...args: any[]) => void): this
  removeListener(eventName: string | symbol, listener: (...args: any[]) => void): this
  removeAllListeners(event?: string | symbol): this
  initialize?: () => void
  disconnect?: () => void
  close?: () => void
  chainId?: number
}

export interface WindowProvider extends Window {
  ethereum?: MetaMaskEthereumProvider
}

export type EthereumProvider = MetaMaskEthereumProvider | string | undefined

export interface DeviceInfo {
  address: string
  device_id: string
  content: string
  signature: string
  reg_code?: string
}

export interface AndroidGlobal {
  getDeviceInfo: (timeStamp: number) => any
  onReceiveTitle: (title: string) => void
  startWalletList: () => void
  openBrowser: (url: string) => void
  openWebPage: (url: string) => void
  openMarketPage: (token?: string, chain?: string) => void
  back?: () => void
}

export interface ExtendWindow extends Window {
  main?: AndroidGlobal,
  _tw_?: AndroidGlobal,
  WKWebViewJavascriptBridge?: {
    callHandler: any
  }
  WKWVJBCallbacks?: any[]
  webkit?: {
    messageHandlers?: {
      iOS_Native_InjectJavascript?: {
        postMessage?: any
      }
    }
  }
}

