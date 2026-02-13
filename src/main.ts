import '@unocss/reset/tailwind.css'
import 'uno.css'
import { createApp } from 'vue'
// import router from '~/router'
import App from './App.vue'
import { createPinia } from 'pinia'
import i18n from '~/lang'

// import './iconfont/iconfont.css' // iconfont
// import './iconfont/iconfont.js'
import './styles/main.css'
// import './iconpark/index.js'
// import './iconpark/index.css'

import 'amfe-flexible'

import 'vant/es/dialog/style'
import 'vant/es/toast/style'
import 'vant/es/notify/style'

import './styles/main.scss'
import { Lazyload } from 'vant'
import {resetHtmlFontSize,initBridge } from '~/utils/utils'
import directive from '~/directive'

const pinia = createPinia()

const app = createApp(App)
initBridge()
resetHtmlFontSize()

directive(app)

app.use(Lazyload)

// app.use(router)

app.use(i18n)

app.use(pinia);

app.mount('#app')
// (window as any).vemachine.generateToken().finally(() => {
//   app.mount('#app')
// })
