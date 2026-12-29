import type { RouteRecordRaw } from 'vue-router';
import admin from './routes/admin';
import auth from './routes/auth';
import shared from './routes/shared';

const routes: RouteRecordRaw[] = [
  ...auth,
  ...shared,
  ...admin,
  { path: '/:catchAll(.*)*', component: () => import('@/pages/ErrorNotFound.vue') },
];

export default routes;
