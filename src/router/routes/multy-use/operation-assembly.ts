import { RouteRecordRaw } from 'vue-router';

const operationAssemblyRoute: RouteRecordRaw = {
  path: 'assembly/operation-assemble/:operationId/:operationName',
  component: () => import('@/views/Assembly/OperationAssemble.vue'),
  props: true,
  meta: {
    title: 'Операции сборки'
  }
};

export default operationAssemblyRoute;
