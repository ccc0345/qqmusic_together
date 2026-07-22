import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('@/views/Home.vue')
    },
    {
      path: '/listen-together',
      name: 'ListenTogether',
      component: () => import('@/views/ListenTogether.vue')
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue')
    },
    {
      path: '/playlist',
      name: 'Playlist',
      component: () => import('@/views/Playlist.vue')
    }
  ]
})

export default router
