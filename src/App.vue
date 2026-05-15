<script lang="ts" setup>
  import IndexCom from '~/views/index.vue'
  import { setLanguage } from '~/utils/utils'
  import { useValidateStore } from '~/stores'
  let validateStore = useValidateStore()
  let userAgent = window.navigator.userAgent
  let isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
  function init() {
    let queryString = location.search
    let params = new URLSearchParams(queryString)
    let lang = (params.get('lang') || params.get('language')) as string
    setLanguage(lang)
  }

  onBeforeMount(() => {
    init()
  })
</script>
<template>
  <main :key="validateStore.routeKey" style="min-height: 100vh">
    <IndexCom></IndexCom>
    <!-- <Component :is="!isMobile?IndexCom2:IndexCom" /> -->
  </main>
</template>
