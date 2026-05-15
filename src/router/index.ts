import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('~/views/index.vue'),
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('~/views/admin.vue'),
    },
  ],
})

export default router
