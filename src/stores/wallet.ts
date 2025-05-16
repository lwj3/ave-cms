import { defineStore } from 'pinia'
import { EthereumProvider } from '~/utils/type'
import { NETWORKS } from '~/utils/constants'
const storage = useStorage('chainsConfig', [], localStorage)

export const useWalletStore = defineStore('wallet', {
  state: () => {
    return {
      provider: '' as EthereumProvider,
      chainId: '' as string | number,
      wallet: '',
      accounts: [] as string[],
      walletAddress: '',
    }
  },
  getters: {
    chain(state) {
      let chainsConfig = NETWORKS
      chainsConfig = storage.value.length === 0 ? NETWORKS : chainsConfig
      let chainInfo = chainsConfig.find(i => Number(i.chain_id) === Number(state.chainId))
      return chainInfo?.net_name || ''
    }
  },
  actions: {
    setWallet(wallet: string) {
      this.wallet = wallet
      localStorage.currentWallet = wallet
    },
    setProvider(provider: EthereumProvider) {
      this.provider = provider
    },
    setChainId(chainId: string | number) {
      if(!isNaN(Number(chainId))) {
        this.chainId = parseInt(String(chainId))
      } else {
        this.chainId = chainId
      }
      localStorage.chainId = chainId || ''
    },
    setWalletAddress(walletAddress: string) {
      if(!isNaN(Number(this.chainId))) {
        this.walletAddress = walletAddress.toLowerCase()
      } else {
        this.walletAddress = walletAddress
      }
      if (localStorage.walletAddress !== this.walletAddress) {
        localStorage.walletAddress = this.walletAddress
      }
    },
    disconnect() {
      const wallet = ['MetaMask', 'WalletConnect', 'WalletLink']
      try {
        if (this.wallet === wallet[1]) {
          if (typeof this.provider !== 'string') {
            this.provider?.disconnect?.()
          }
        } else if (this.wallet === wallet[2]) {
          if (typeof this.provider !== 'string') {
            this.provider?.close?.()
          }
        }
      } catch(err) {
        console.log(err)
      }
      this.wallet = ''
      this.provider = ''
      this.walletAddress = ''
      this.chainId = ''
    },
  }
})
