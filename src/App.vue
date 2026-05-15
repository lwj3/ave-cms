<script lang="ts" setup>
import IndexCom from '~/views/index.vue'
import { setLanguage } from '~/utils/utils'

function init() {
  const queryString = location.search
  const params = new URLSearchParams(queryString)
  const lang = (params.get('lang') || params.get('language')) as string
  setLanguage(lang)
}

onBeforeMount(() => {
  init()
})
</script>

<template>
  <main style="min-height: 100vh">
    <IndexCom />
    <!-- <Component :is="!isMobile?IndexCom2:IndexCom" /> -->
  </main>
</template>
