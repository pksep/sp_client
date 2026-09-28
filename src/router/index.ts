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
import type { ProductionJournalMode } from '@/api/journals';
import { showMessage } from '@/utils';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes as RouteRecordRaw[]
});

const routerSseEvents = new RouterSseEvents();
const journalsApi = useJournalsApi();
const HEARTBEAT_INTERVAL_MS = 30_000;

interface ActiveWorkModeSession {
  id: number;
  mode: ProductionJournalMode;
}

let activeWorkModeSession: ActiveWorkModeSession | null = null;
let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
let modeSessionTransition: Promise<void> = Promise.resolve();

const stopHeartbeat = (): void => {
  if (heartbeatTimer !== null) clearInterval(heartbeatTimer);
  heartbeatTimer = null;
};

const startHeartbeat = (session: ActiveWorkModeSession): void => {
  stopHeartbeat();

  heartbeatTimer = setInterval((): void => {
    if (activeWorkModeSession?.id !== session.id) return;

    void journalsApi.heartbeatMode(session.mode, session.id).catch(error => {
      console.error('Не удалось подтвердить активность рабочего режима', error);
    });
  }, HEARTBEAT_INTERVAL_MS);
};

const recordModeExitWithoutBlocking = (
  session: ActiveWorkModeSession
): void => {
  void journalsApi.recordModeExit(session.mode, session.id).catch(error => {
    console.error('Не удалось зафиксировать выход из режима', error);
  });
};

const transitionWorkMode = (
  nextMode: ProductionJournalMode | null
): Promise<void> => {
  const transition = modeSessionTransition.then(async (): Promise<void> => {
    if (activeWorkModeSession?.mode === nextMode) return;

    if (activeWorkModeSession) {
      const previous = activeWorkModeSession;
      activeWorkModeSession = null;
      stopHeartbeat();

      if (!nextMode) {
        recordModeExitWithoutBlocking(previous);
        return;
      }

      try {
        await journalsApi.recordModeExit(previous.mode, previous.id);
      } catch (error) {
        console.error('Не удалось зафиксировать выход из режима', error);
      }
    }

    if (!nextMode) return;

    const session = await journalsApi.recordModeEntry(nextMode);
    activeWorkModeSession = {
      id: session.id,
      mode: nextMode
    };
    startHeartbeat(activeWorkModeSession);
  });

  modeSessionTransition = transition.catch(error => {
    console.error('Не удалось обновить сеанс рабочего режима', error);
    showMessage('', 'Не удалось начать запись работы в режиме', 'e');
  });

  return transition;
};

export const closeActiveWorkModeSession = (): Promise<void> =>
  transitionWorkMode(null);

window.addEventListener('pagehide', (): void => {
  if (!activeWorkModeSession) return;

  const session = activeWorkModeSession;
  activeWorkModeSession = null;
  stopHeartbeat();
  journalsApi.recordModeExitOnUnload(session.mode, session.id);
});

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

    const authorization = await isAuth(to, from);

    if (authorization === 'unavailable') return true;

    if (authorization === true) {
      const nextMode = isWorkMode(to.meta.workMode) ? to.meta.workMode : null;

      try {
        await transitionWorkMode(nextMode);
      } catch {
        // Навигация остаётся доступной, ошибка записи показана отдельно.
      }
    }

    return authorization;
  } catch (e) {
    console.error(e);
    showMessage(
      '',
      e instanceof Error ? e.message : 'Не удалось открыть страницу',
      'e'
    );
    return false;
  }
});

router.afterEach((to: RouteLocationNormalized, _from, failure): void => {
  if (failure) return;

  const title = to.meta.title || to.name;
  nextTick(() => (document.title = String(title) || 'NPO Автоматив'));

  routerSseEvents.updateListener(to.path);
});

export default router;
