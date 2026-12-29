import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [{ path: '', component: () => import('@/pages/auth/LoginPage.vue') }],
  },
  {
    path: '/password',
    component: () => import('@/layouts/AuthLayout.vue'),
    meta: { roles: ['developer', 'admin', 'agent'] },
    children: [{ path: '', component: () => import('@/pages/auth/PasswordPage.vue') }],
  },
] satisfies RouteRecordRaw[];
