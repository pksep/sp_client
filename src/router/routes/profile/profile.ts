import { useAuthStore } from '@/stores/auth';
import { RouteRecordRaw } from 'vue-router';

const profileChildrens: RouteRecordRaw[] = [
  {
    path: ':id',
    name: 'profile',
    component: () => import('@/views/Profile/ProfilePage.vue'),

    props: true,
    beforeEnter: to => {
      const authStore = useAuthStore();
      const id = authStore.getAuth?.id;

      if (id && String(to.params.id) === String(id)) {
        return true;
      } else if (id) {
        return { name: 'profile', params: { id: String(id) } };
      }
      return { name: 'main' };
    }
  }
];

const profileRoute: RouteRecordRaw = {
  path: '/profile',
  children: profileChildrens,
  meta: {
    title: 'Мой профиль'
  }
};

export default profileRoute;
