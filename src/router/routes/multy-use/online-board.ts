import { RouteRecordRaw } from 'vue-router';

const onlineBoardRoute: RouteRecordRaw = {
  path: 'online-board/',
  component: () => import('@/views/OnlineBoard/OnlineBoard'),
  props: route => ({
    userIdByProductionTask: route.query.userIdByProductionTask,
    orderType: route.query.orderType
  }),
  meta: { title: 'Онлайн табло' }
};

export default onlineBoardRoute;
