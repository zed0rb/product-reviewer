import type { RouteRecordRaw } from 'vue-router'

import ProductsListView from '@/views/ProductsListView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

export const routes: RouteRecordRaw[] = [
  {
    path: '/products',
    children: [
      {
        path: '',
        name: 'products',
        component: ProductsListView,
        alias: '/',
      },
      {
        path: ':id',
        name: 'product-details',
        component: () => import('@/views/ProductDetailsView.vue'),
        props: true,
      },
    ],
  },
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue') },
  { path: '/register', name: 'register', component: () => import('@/views/RegisterView.vue') },
  { path: '/verify', name: 'verify', component: () => import('@/views/VerifyEmailView.vue') },
  /*
  {
    path: '/me',
    name: 'user',
    component: () => import('@/views/UserView.vue'),
  },
  */
  {
    path: '/categories',
    name: 'categories',
    component: () => import('@/views/CategoriesView.vue'),
    meta: { requiresAdmin: true },
  },

  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]
