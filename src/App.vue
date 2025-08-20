<template>
  <main style="min-height: 100vh" :key="validateStore.routeKey">
    <!-- <IndexCom></IndexCom> -->
    <Component :is="!isMobile?IndexCom2:IndexCom" />
  </main>
</template>
<script lang="ts" setup>
  import IndexCom from '~/views/index.vue'
  import IndexCom2 from '~/views/index2.vue'
  import { setLanguage } from '~/utils/utils'
  import { useValidateStore, useBotStore } from '~/stores'
  let validateStore = useValidateStore()
  let userAgent = window.navigator.userAgent
  let isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
  function init() {
    let queryString = location.search
    let params = new URLSearchParams(queryString)
    let lang = (params.get('lang') || params.get('language')) as string
    setLanguage(lang)
    // let acc = (params.get('acc') || params.get('accessToken')) as string
    // let ref = (params.get('ref') || params.get('refreshToken')) as string
    // if (acc && ref) {
    //   useBotStore().setAccessToken(acc)
    //   useBotStore().setRefreshToken(ref)
    // }
    // let wallet = (params.get('wallet') || params.get('address')) as string
    // let chain = params.get('chain') as string
    // if (wallet || chain) {
    //   useBotStore().setDeWallet({
    //     address: wallet,
    //     chain: chain
    //   })
    // }
    // let from = params.get('from') as string
    // if (from) {
    //   sessionStorage.track_from = from
    // }
    // useBotStore().init()
  }

  onBeforeMount(() => {
    init()
  })


</script>


