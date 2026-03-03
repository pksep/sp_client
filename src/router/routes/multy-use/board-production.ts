import { RouteRecordRaw } from 'vue-router';

const boardProductionRoute: RouteRecordRaw = {
  path: 'board-production',
  component: () => import('@/views/OnlineBoard/OnlineBoardProduction.vue'),
  props: route => ({
    userIdByProductionTask: route.query.userIdByProductionTask,
    orderType: route.query.orderType
  }),
  meta: { title: 'Онлайн табло по ПЗ' }
};

export default boardProductionRoute;
