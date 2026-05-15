import '@unocss/reset/tailwind.css'
import 'uno.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import router from '~/router'
import { Lazyload } from 'vant'
import App from './App.vue'
import i18n from '~/lang'
import './styles/main.css'

import 'amfe-flexible'

import 'vant/es/dialog/style'
import 'vant/es/toast/style'
import 'vant/es/notify/style'

import './styles/main.scss'

import { initBridge, resetHtmlFontSize } from '~/utils/utils'
import directive from '~/directive'

const app = createApp(App)
initBridge()
resetHtmlFontSize()

directive(app)

app.use(createPinia())
app.use(Lazyload)

app.use(router)

app.use(i18n)

app.mount('#app')
// (window as any).vemachine.generateToken().finally(() => {
//   app.mount('#app')
// })
