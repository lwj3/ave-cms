<script lang="ts" setup>
import { setLanguage } from '~/utils/utils'
import { useSiteConfigStore } from '~/stores/config'

const siteStore = useSiteConfigStore()

function init() {
  // 兼容 hash 路由：如 /#/?lang=en&activity=test，?xxx 在 hash 后，location.search 为空
  const search = new URLSearchParams(location.search)
  let lang = search.get('lang') || search.get('language') || ''
  if (!lang) {
    const hash = location.hash || ''
    const idx = hash.indexOf('?')
    if (idx >= 0) {
      const hp = new URLSearchParams(hash.slice(idx + 1))
      lang = hp.get('lang') || hp.get('language') || ''
    }
  }
  setLanguage(lang)
}

onBeforeMount(() => {
  init()
  // 全局加载站点配置（主题/模块/头图等）
  const lang = localStorage.language || 'zh-cn'
  siteStore.load(lang)
})
</script>

<template>
  <main style="min-height: 100vh">
    <router-view />
  </main>
</template>
