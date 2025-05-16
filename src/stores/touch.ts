import { defineStore } from 'pinia'
import { useMouse } from '@vueuse/core'
// import { ExtendWindow } from '~/utils/type'

export const useMouseStore = defineStore('mouse', {
  state: () => {
    return {
      mousePosition: useMouse({resetOnTouchEnds: true, type: 'page'})
    }
  },
  getters: {

  },
  actions: {

  }
})

// let oldMousePosition = {x:0, y:0, sourceType: 'touch'}

// watch(mousePosition, (val, oldVal) => {
//   let {x, y, sourceType} = val
//   if (sourceType === 'touch') {
//     let xo = Math.abs(x - oldMousePosition.x)
//     let yo = Math.abs(y - oldMousePosition.y)
//     if (xo=== 0 && yo===0) {
//       return
//     }
//     if (xo >= yo) {
//       let dom = document.getElementById(chartId)
//       if (!dom) {
//         return
//       }
//       let myChart = echarts.getInstanceByDom(dom)
//       let option = {
//         dataZoom: {
//           start: 80,
//           end: 100,
//           type: 'inside',
//           zoomOnMouseWheel: false,
//           preventDefaultMouseMove: true
//         },
//       }
//       if (myChart) {
//         myChart.setOption(option)
//       }
//     } else {
//       let dom = document.getElementById(chartId)
//       if (!dom) {
//         return
//       }
//       let myChart = echarts.getInstanceByDom(dom)
//       let option = {
//         dataZoom: {
//           start: 80,
//           end: 100,
//           type: 'inside',
//           zoomOnMouseWheel: false,
//           preventDefaultMouseMove: false
//         },
//       }
//       if (myChart) {
//         myChart.setOption(option)
//       }
//     }
//     oldMousePosition = {x, y, sourceType}
//   }
// })
