import boardProductionRoute from '@/router/routes/multy-use/board-production';
import onlineBoardRoute from '@/router/routes/multy-use/online-board';
import assembleProductionRoute from '@/router/routes/production/assemble/assemble';
import metalloworkingProductionRoute from '@/router/routes/production/metalloworking/metalloworking';
import productionTaskRoute from '@/router/routes/production/production-task/production-task';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';
import boardProductionMORoute from '@/router/routes/multy-use/board-production-mo';

const productionChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'production',
    component: () => import('@/views/Production/Production.vue')
  },

  {
    path: 'manual',
    name: 'manual-mode',
    component: () => import('@/views/Production/ManualMode/ManualMode.vue'),
    meta: { title: 'Ручной режим' }
  },

  {
    path: 'auto',
    name: 'auto-mode',
    component: () => import('@/views/Production/AutoMode/AutoMode.vue'),
    meta: { title: 'Автоматический режим' }
  },

  {
    path: 'observer',
    name: 'observer-mode',
    component: () => import('@/views/Production/ObserverMode/ObserverMode.vue'),
    meta: { title: 'Режим наблюдателя' }
  },

  productionTaskRoute,
  metalloworkingProductionRoute,
  assembleProductionRoute,

  getMultyRoute(boardProductionRoute, 'production-board-production'),

  getMultyRoute(boardProductionMORoute, 'production-board-production-mo'),

  getMultyRoute(onlineBoardRoute, 'production-online-board')
];

const productionRoute: RouteRecordRaw = {
  path: '/production',
  children: productionChildren
};

export default productionRoute;
