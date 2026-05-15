import path from 'path'
import { defineConfig } from 'vite'
import Vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Unocss from 'unocss/vite'
import { VantResolver } from 'unplugin-vue-components/resolvers'
import postcssPxToRem from 'postcss-pxtorem'
import autoprefixer from 'autoprefixer'
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite'
import legacy from '@vitejs/plugin-legacy'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createHtmlPlugin } from 'vite-plugin-html'
import { loadEnv } from 'vite'

export default ({ mode }: { mode: any, command:any }) => {
  const env = loadEnv(mode, process.cwd())
  return defineConfig({
    resolve: {
      alias: {
        '~/': `${path.resolve(__dirname, 'src')}/`,
        '~@': `${path.resolve(__dirname, 'src')}/`,
      },
    },
    plugins: [
      Vue({
        reactivityTransform: true,
      }),
      VueI18nPlugin({
        globalSFCScope: true,
        strictMessage: false,
        escapeHtml: true,
        include: [
          resolve(dirname(fileURLToPath(import.meta.url)), 'src/lang/en.ts'),
          resolve(dirname(fileURLToPath(import.meta.url)), 'src/lang/zh-cn.ts'),
        ],
      }),

      // https://github.com/antfu/unplugin-auto-import
      AutoImport({
        imports: [
          'vue',
          'vue/macros',
          'vue-router',
          '@vueuse/core',
        ],
        dts: true,
        dirs: [
          './src/composables',
        ],
        vueTemplate: true,
      }),
      // https://github.com/antfu/unocss
      // see unocss.config.ts for config
      Unocss(),
      Components({
        dts: true,
        resolvers: [VantResolver()]
      }),

      legacy({
        targets: ['defaults', 'not IE 11']
      }),
      createHtmlPlugin({
        /**
         * 需要注入 index.html ejs 模版的数据
         */
        inject: {
          data: {
            VITE_BUILD_MODE: env.VITE_BUILD_MODE,
          },
        },
      })
    ],
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern' // or "modern"
        }
      },
      postcss: {
        plugins: [
          autoprefixer(),
          postcssPxToRem({
            rootValue: 37.5,
            propList: ['*'],
            exclude: /unrem\.css/i
          }),
        ],
      },
    },
    server: {
      proxy: {
        '/api': {
          target: env.VITE_DEV_API_TARGET || 'http://localhost:4000',
          changeOrigin: true,
        },
        '/uploads': {
          target: env.VITE_DEV_API_TARGET || 'http://localhost:4000',
          changeOrigin: true,
        },
      },
    }
  })
}
