import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';

const assembleChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'assembly',
    component: () => import('@/views/Assembly/Assembly.vue')
  },
  getMultyRoute(
    operationAssemblyRoute,
    'production-assembly-operation-assembly'
  )
];

const assembleProductionRoute: RouteRecordRaw = {
  path: 'assembly',
  children: assembleChildren,
  meta: { title: 'Сборка' }
};

export default assembleProductionRoute;
