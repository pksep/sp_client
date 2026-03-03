import { RouteRecordRaw } from 'vue-router';

const inventaryChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'inventary',
    component: () => import('@/views/Inventary/BaseInventary.vue')
  },

  {
    path: 'edit/:copy/:id',
    name: 'inventary-edit',
    component: () => import('@/views/Inventary/BaseInventaryEdit.vue'),
    props: true,
    meta: { parent: '/inventary', title: 'Редактирование техники и инвентаря' }
  },

  {
    path: 'create/',
    name: 'inventary-create',
    component: () => import('@/views/Inventary/BaseInventaryAdd.vue'),
    meta: { parent: '/inventary', title: 'Создание техники и инвентаря' }
  }
];

const inventaryRoute: RouteRecordRaw = {
  path: '/inventary',
  children: inventaryChildren,
  meta: { title: 'База техники и инвентаря' }
};

export default inventaryRoute;
