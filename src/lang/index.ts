import { createI18n } from 'vue-i18n'
import { getLocale } from '../utils/utils'
import enLocale from './en'
import zhLocale from './zh-cn'

const language = enLocale //localStorage.language || getLocale()

const i18n = createI18n({
  locale: language,
  fallbackLocale: 'en',
  messages: {
    en: enLocale,
    'zh-cn': zhLocale
  }
})
export default i18n
