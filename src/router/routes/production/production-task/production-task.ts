import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import taskByToperationMetalloworkingRoute from '@/router/routes/multy-use/task-by-toperation-metalloworking';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';

const productionTaskChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'production-task',
    component: () =>
      import('@/views/Production/ProductionTask/ProductionTask.vue')
  },

  {
    path: 'create-production-task/:productionType',
    name: 'create-production-task',
    component: () =>
      import(
        '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue'
      ),
    meta: { title: 'Создание производственного задания' }
  },

  {
    path: 'task-by-user/:taskId/:userId',
    name: 'task-by-user',
    component: () => import('@/views/Production/ProductionTask/TaskByUser.vue'),
    props: route => ({
      // Фильтр старта даты
      startDate: route.query.startDate,

      // Фильтр окончания даты
      endDate: route.query.endDate,

      // Производственное задание
      taskId: route.params.taskId,

      // Пользователь
      userId: route.params.userId
    }),
    meta: { title: 'Производственное задание для пользователя' }
  },

  {
    path: 'task-by-equipment/:taskId/:equipmentId',
    name: 'task-by-equipment',
    component: () =>
      import('@/views/Production/ProductionTask/TaskByEquipment.vue'),
    props: route => ({
      // Фильтр старта даты
      startDate: route.query.startDate,

      // Фильтр окончания даты
      endDate: route.query.endDate,

      // Производственное задание
      taskId: route.params.taskId,

      // Оборудование
      equipmentId: route.params.equipmentId
    }),
    meta: { title: 'Производственное задание для оборудованию' }
  },

  getMultyRoute(taskByToperationRoute, 'production-task-by-toperation'),
  getMultyRoute(
    taskByToperationMetalloworkingRoute,
    'task-by-toperation-metalloworking'
  )
];

const productionTaskRoute: RouteRecordRaw = {
  path: 'production-task',
  children: productionTaskChildren,
  meta: { title: 'Производственные задания' }
};

export default productionTaskRoute;
