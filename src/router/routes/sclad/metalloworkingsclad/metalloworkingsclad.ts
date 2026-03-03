import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';

const metalloworkinscladChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'metalloworkingsclad',
    component: () =>
      import('@/views/Sclad/MetalloworkingSclad/MetalloworkingSclad.vue')
  },

  getMultyRoute(operationMetallRoute, 'metalloworkingsclad-operation-metall')
];

const metalloworkingscladRoute: RouteRecordRaw = {
  path: 'metalloworkingsclad',
  children: metalloworkinscladChildren,
  meta: { title: 'Заказ склада на металлообработку' }
};

export default metalloworkingscladRoute;
