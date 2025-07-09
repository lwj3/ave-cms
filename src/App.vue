<template>
  <main style="min-height: 100vh" :key="validateStore.routeKey">
    <IndexCom></IndexCom>
  </main>
</template>
<script lang="ts" setup>
  import IndexCom from '~/views/index.vue'
  import { setLanguage } from '~/utils/utils'
  import { useValidateStore, useBotStore } from '~/stores'
  let validateStore = useValidateStore()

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


