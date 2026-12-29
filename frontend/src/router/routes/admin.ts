import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/admin',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { roles: ['admin', 'developer'] },
    children: [{ path: 'users', component: () => import('@/pages/admin/user/UsersPage.vue') }],
  },
] satisfies RouteRecordRaw[];
