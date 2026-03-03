import { RouteRecordRaw } from 'vue-router';

const materialChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'basematerial',
    component: () => import('@/views/Materials/BaseMaterial.vue')
  },

  {
    path: 'add',
    name: 'material-add',
    component: () => import('@/views/Materials/BaseMaterialAdd.vue'),
    props: true,
    meta: { title: 'Создание материала' }
  },

  {
    path: 'edit/:copy/:id',
    name: 'material-edit',
    component: () => import('@/views/Materials/BaseMaterialEdit.vue'),
    props: true,
    meta: { title: 'Редактирование материала' }
  }
];

const materialRoute: RouteRecordRaw = {
  path: '/basematerials',
  children: materialChildren,
  meta: { title: 'База Материалов' }
};

export default materialRoute;
