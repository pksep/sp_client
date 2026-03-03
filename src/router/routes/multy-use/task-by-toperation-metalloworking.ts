import { RouteRecordRaw } from 'vue-router';

const taskByToperationMetalloworkingRoute: RouteRecordRaw = {
  path: 'task-by-toperation-metalloworking',
  component: () =>
    import(
      '@/views/Production/ProductionTask/TaskByTOperationMetalloworking.vue'
    ),
  meta: {
    title: 'Производственные задания по операции'
  },
  props: route => ({
    productionOperationType: route.query.productionOperationType,
    tOperationId: route.query.tOperationId,
    productionTaskIds: route.query.productionTaskIds,
    equipmentIdsFilter: route.query.equipmentIdsFilter,
    startDate: route.query.startDate,
    endDate: route.query.endDate
  })
};

export default taskByToperationMetalloworkingRoute;
