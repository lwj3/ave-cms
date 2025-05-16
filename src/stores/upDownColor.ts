import { defineStore } from 'pinia'

const Color1 = ['#12B886']
const Color2 = ['#F6465D']
export const useUpDownColorStore = defineStore('upDownColor', {
  state: () => {
    return {
      typeUpDown: localStorage.typeUpDown || '0',
    }
  },
  getters: {
    upColor(state) {
      return state.typeUpDown !== '1' ? Color1 : Color2
    },
    downColor(state) {
      return state.typeUpDown !== '1' ? Color2 : Color1
    }
  },
  actions: {
    setTypeUpDown(typeUpDown: string) {
      this.typeUpDown = typeUpDown
      localStorage.typeUpDown = typeUpDown
    }
  }
})
