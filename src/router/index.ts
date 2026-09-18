import { nextTick } from 'vue';
import {
  createRouter,
  createWebHistory,
  RouteLocationNormalized,
  RouteRecordRaw
} from 'vue-router';
import { routes } from '@/router/routes';
import { isAuth } from '@/router/modules/auth';
import { RouterSseEvents } from '@/router/modules/sse';
import { useAuthStore } from '@/stores/auth';
import { isWorkMode } from '@/stores/system-settings';
import useJournalsApi from '@/api/journals';
import { showMessage } from '@/utils';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes as RouteRecordRaw[]
});

const routerSseEvents = new RouterSseEvents();
const journalsApi = useJournalsApi();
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
    routerSseEvents.removeListeners();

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

  routerSseEvents.updateListener(to.path);

  if (isWorkMode(to.meta.workMode)) {
    try {
      await journalsApi.recordModeEntry(to.meta.workMode);
    } catch (error) {
      console.error('Не удалось зафиксировать вход в рабочий режим', error);
    }
  }
});

export default router;
