import BigNumber from 'bignumber.js'

export const Max256 = new BigNumber(2).exponentiatedBy(256).minus(1)

export const MAX_UINT_AMOUNT = '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'

export const NATIVE_TOKEN = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'

export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000'

export const DEBANK_CHAINS = {
  1: 'eth',
  56: 'bsc',
  100: 'xdai',
  250: 'ftm',
  137: 'matic',
  66: 'okt',
  128: 'heco',
  43114: 'avax',
  10: 'op',
  42161: 'arb',
  42220: 'celo'
}

export const CHAIN_INFO: {[key: string]: {name: string; rpcUrl: string; blockExplorerUrl: string; netName: string; debankId: string}} = {
  1: {
    name: 'Ethereum',
    rpcUrl: '',
    blockExplorerUrl: 'https://etherscan.io',
    netName: 'eth',
    debankId: 'eth'
  },
  56: {
    name: 'BSC',
    rpcUrl: 'https://bsc-dataseed.binance.org/',
    blockExplorerUrl: 'https://bscscan.com',
    netName: 'bsc',
    debankId: 'bsc'
  },
  128: {
    name: 'Heco',
    rpcUrl: 'https://http-mainnet.hecochain.com',
    blockExplorerUrl: 'https://hecoinfo.com',
    netName: 'heco',
    debankId: 'heco'
  },
  137: {
    name: 'Polygon',
    rpcUrl: 'https://rpc-mainnet.maticvigil.com/',
    blockExplorerUrl: 'https://polygonscan.com',
    netName: 'polygon',
    debankId: 'matic'
  },
  66: {
    name: 'OEC',
    rpcUrl: 'https://exchainrpc.okex.org',
    blockExplorerUrl: 'https://www.oklink.com/okexchain',
    netName: 'oec',
    debankId: 'okt'
  },
  250: {
    name: 'Fantom',
    rpcUrl: 'https://rpcapi.fantom.network/',
    blockExplorerUrl: 'https://ftmscan.com',
    netName: 'ftm',
    debankId: 'ftm'
  },
  42161: {
    name: 'Arbitrum',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    blockExplorerUrl: 'https://arbiscan.io',
    netName: 'arbitrum',
    debankId: 'arb'
  },
  43114: {
    name: 'Avalanche',
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    blockExplorerUrl: 'https://snowtrace.io',
    netName: 'avalanche',
    debankId: 'avax'
  },
  tron: {
    name: 'Tron',
    rpcUrl: '',
    blockExplorerUrl: 'https://tronscan.io/#',
    netName: 'tron',
    debankId: ''
  },
  solana: {
    name: 'Solana',
    rpcUrl: '',
    blockExplorerUrl: 'https://solscan.io',
    netName: 'solana',
    debankId: ''
  },
  71394: {
    name: 'Godwoken',
    rpcUrl: 'https://mainnet.godwoken.io/rpc/eth-wallet',
    blockExplorerUrl: 'https://www.layerview.io',
    netName: 'nervos',
    debankId: ''
  },
  99999: {
    name: 'UBC',
    rpcUrl: 'https://rpc.uschain.network',
    blockExplorerUrl: 'https://scan.uschain.network',
    netName: 'uschain',
    debankId: ''
  }
}

export { default as NETWORKS } from './chains.json'


export const MAIN_COIN = {
  '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee-eth': '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2-eth',
  '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee-bsc': '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c-bsc',
  '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee-polygon': '0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270-polygon',
  '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee-heco': '0x5545153ccfca01fbd7dd11c0b23ba694d9509a6f-heco'
}

