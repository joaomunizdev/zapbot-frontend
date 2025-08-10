import { createRouter, createWebHistory } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import LoginPage from '@/views/LoginPage.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import HomePage from '@/views/HomePage.vue'

const routes = [
  {
    path: '/auth',
    name: 'auth',
    component: AuthLayout,
    children: [
      {
        path: '/login',
        name: 'Login',
        component: LoginPage,
      },
    ],
  },
  {
    path: '/',
    name: 'root',
    component: DefaultLayout,
    redirect: '/home',
    children: [
      {
        path: '/home',
        name: 'home',
        component: HomePage,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
