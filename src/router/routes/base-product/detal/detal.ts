import { RouteRecordRaw } from 'vue-router';

const detalChildren: RouteRecordRaw[] = [
  {
    path: 'edit/:copy/:id',
    name: 'detal-edit',
    component: () => import('@/views/Detal/EditDetal.vue'),
    props: true,
    meta: { title: 'Редактирование детали' }
  },

  {
    path: 'add',
    name: 'detal-add',
    component: () => import('@/views/Detal/AddDetal.vue'),
    meta: { title: 'Создание детали' }
  }
];

const detalRoute: RouteRecordRaw = {
  path: 'detal',
  children: detalChildren
};

export default detalRoute;
