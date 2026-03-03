import { nextTick } from 'vue';
import {
  createRouter,
  createWebHistory,
  NavigationGuardNext,
  RouteLocationNormalized,
  RouteRecordRaw
} from 'vue-router';
import { routes } from '@/router/routes';
import { isAuth } from '@/router/modules/auth';
import { RouterSseEvents } from '@/router/modules/sse';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes as RouteRecordRaw[]
});

const routerSseEvents = new RouterSseEvents();
router.beforeEach(async (to, from) => {
  const authStore = useAuthStore();

  if (to.name === 'Редактировать Технику|Инвентарь') {
    const copy = to.params.copy;
    const newRouteName =
      copy === 'true'
        ? 'Редактировать Технику (Копия)'
        : 'Редактировать Технику';

    document.title = newRouteName;
    to.meta.routeName = newRouteName;
  }

  try {
    routerSseEvents.setStore();
    nextTick(() => routerSseEvents.removeListeners());

    const redirect = to.query.redirect as string | undefined;
    const token = authStore.getAuth?.token;

    if (redirect && token) {
      window.location.href = redirect + '?token=' + token;
      return false;
    }

    return await isAuth(to, from);
  } catch (e) {
    showMessage('', e.message, 'e');
    setTimeout(() => {
      authStore.unAuth();
    }, 1000);
    return '/';
  }
});

router.afterEach(async (to: RouteLocationNormalized) => {
  const title = to.meta.title || to.name;
  nextTick(() => (document.title = String(title) || 'NPO Автоматив'));

  routerSseEvents.updateListener();
});

export default router;
