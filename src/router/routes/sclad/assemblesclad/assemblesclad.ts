import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { $tt } from '@/utils/translate';
import { RouteRecordRaw } from 'vue-router';

const assemblescladChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'assemblysclad',
    component: () => import('@/views/Sclad/AssemblySclad/AssemblySclad.vue')
  },

  getMultyRoute(operationAssemblyRoute, 'assemblysclad-operation-assembly')
];

const assemblescladRoute: RouteRecordRaw = {
  path: 'assemblesclad',
  children: assemblescladChildren,
  meta: { title: $tt('views.assemblySclad.title') }
};

export default assemblescladRoute;
