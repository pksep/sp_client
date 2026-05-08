import { RouteRecordRaw } from 'vue-router';

const productionChildren: RouteRecordRaw[] = [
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
  }
];

const productionRoute: RouteRecordRaw = {
  path: '/production',
  children: productionChildren
};

export default productionRoute;
