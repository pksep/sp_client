import { RouteRecordRaw } from 'vue-router';

const boardProductionMORoute: RouteRecordRaw = {
  path: 'board-production-mo',
  component: () => import('@/views/OnlineBoard/OnlineBoardProductionMO.vue'),
  props: route => ({
    userIdByProductionTask: route.query.userIdByProductionTask,
    orderType: route.query.orderType
  }),
  meta: { title: 'Онлайн табло для МО по ПЗ Сборки' }
};

export default boardProductionMORoute;
