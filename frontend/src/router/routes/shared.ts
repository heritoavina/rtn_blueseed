import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { roles: ['developer', 'admin', 'agent'] },
    children: [
      { path: '', component: () => import('@/pages/shared/dashboard/DashboardPage.vue') },
      { path: 'journal/:date?', component: () => import('@/pages/shared/journal/JournalPage.vue') },
      {
        path: 'categories/:category',
        component: () => import('@/pages/shared/journal/CategoryPage.vue'),
      },
      { path: 'calendar', component: () => import('@/pages/shared/history/CalendarPage.vue') },
      { path: 'history', component: () => import('@/pages/shared/history/HistoryPage.vue') },
      {
        path: 'history/changes',
        meta: { roles: ['admin', 'developer'] },
        component: () => import('@/pages/shared/history/ChangesPage.vue'),
      },
      { path: 'history/recap', component: () => import('@/pages/shared/history/RecapPage.vue') },
    ],
  },
] satisfies RouteRecordRaw[];
