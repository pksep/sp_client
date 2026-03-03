import { $tt } from '@/utils/translate';
import { RouteRecordRaw } from 'vue-router';

const rackChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'racks',
    component: () => import('@/views/Sclad/Racks/Rack.vue')
  },

  {
    path: 'create',
    name: 'rack-create',
    component: () => import('@/views/Sclad/Racks/CreateRack.vue'),
    meta: { title: $tt('views.racks.createTitle') }
  },

  {
    path: 'edit/:id',
    name: 'rack-edit',
    component: () => import('@/views/Sclad/Racks/EditRack.vue'),
    meta: { title: $tt('views.racks.editTitle') }
  }
];

const rackRoute: RouteRecordRaw = {
  path: 'racks',
  children: rackChildren,
  meta: { title: 'Стеллаж' }
};

export default rackRoute;
