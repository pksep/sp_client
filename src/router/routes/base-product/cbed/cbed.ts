import { RouteRecordRaw } from 'vue-router';

const cbedChildren: RouteRecordRaw[] = [
  {
    path: '/cbed/edit/:copy/:id',
    name: 'cbed-edit',
    component: () => import('@/views/Cbed/EditCbed.vue'),
    meta: { parent: '/baseproduct', title: 'Редактирование сборочной единицы' }
  },

  {
    path: 'add',
    name: 'cbed-add',
    component: () => import('@/views/Cbed/CreateCbed.vue'),
    meta: { parent: '/baseproduct', title: 'Создание сборочной единицы' }
  }
];

const cbedRoute: RouteRecordRaw = {
  path: 'cbed',
  children: cbedChildren
};

export default cbedRoute;
