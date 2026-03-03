import { RouteRecordRaw } from 'vue-router';

const equipmentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'baseequipment',
    component: () => import('@/views/Equipment/BaseEquipment.vue')
  },

  {
    path: 'edit/:copy/:id',
    name: 'equipment-edit',
    component: () => import('@/views/Equipment/BaseEquipmentEdit.vue'),
    props: true,
    meta: { title: 'Редактирование оборудования' }
  },

  {
    path: 'add',
    name: 'equipment-add',
    component: () => import('@/views/Equipment/BaseEquipmentAdd.vue'),
    meta: { title: 'Создание оборудования' }
  }
];

const equipmentRoute: RouteRecordRaw = {
  path: '/baseequipments',
  children: equipmentChildren,
  meta: { title: 'База оборудования' }
};

export default equipmentRoute;
