import { defineStore } from 'pinia'
import { useTitle } from '@vueuse/core'
import { ExtendWindow } from '~/utils/type'

export const useTitleStore = defineStore('title', {
  state: () => {
    return {
      title: useTitle().value
    }
  },
  actions: {
    setTitle(title: string) {
      if (title) {
        this.title = title
        useTitle().value = title
        // useTitle(title)
        if ((window as ExtendWindow)?._tw_?.onReceiveTitle) {
          (window as ExtendWindow)._tw_?.onReceiveTitle(title)
        } else if ((window as ExtendWindow)?.main?.onReceiveTitle) {
          (window as ExtendWindow).main?.onReceiveTitle(title)
        }
      }
    }
  }
})
