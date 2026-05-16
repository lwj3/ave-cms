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
      path: '/list',
      name: 'list',
      component: () => import('~/views/list.vue'),
    },
    {
      path: '/edit/:id',
      name: 'edit',
      component: () => import('~/views/editor.vue'),
    },
  ],
})

export default router
