import { RouteRecordRaw } from 'vue-router';

const operationMetallRoute: RouteRecordRaw = {
  path: 'metalloworking/operation-metall/:operationId/:operationName',
  name: 'operation-metall',
  component: () => import('@/views/Metalloworking/OperationMetall.vue'),
  props: true,
  meta: {
    title: 'Операции металлообработки'
  }
};

export default operationMetallRoute;
