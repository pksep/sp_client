import { nextTick } from 'vue';
import { ConflictError } from '@pksep/reqi';
import {
  createRouter,
  createWebHistory,
  RouteLocationNormalized,
  RouteRecordRaw
} from 'vue-router';
import { routes } from '@/router/routes';
import { isAuth } from '@/router/modules/auth';
import { isManualEntryRequested } from '@/router/modules/manual-entry';
import { RouterSseEvents } from '@/router/modules/sse';
import { useAuthStore } from '@/stores/auth';
import { isWorkMode } from '@/stores/system-settings';
import useJournalsApi from '@/api/journals';
import type { ProductionJournalMode } from '@/api/journals';
import { showMessage } from '@/utils';
import { SESSION_EXPIRED_EVENT } from '@/utils/api/server-session';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes as RouteRecordRaw[]
});

const routerSseEvents = new RouterSseEvents();
const journalsApi = useJournalsApi();

interface ActiveWorkModeSession {
  id: number;
  mode: ProductionJournalMode;
}

let activeWorkModeSession: ActiveWorkModeSession | null = null;
let requestedMode: ProductionJournalMode | null = null;
let modeSessionTransition: Promise<void> = Promise.resolve();
let refreshPending = false;
let pageUnloading = false;

const syncModeSession = (
  nextMode: ProductionJournalMode | null,
  refresh = false,
  onEntry?: (manualEntryKey?: string) => void
): Promise<void> => {
  const transition = modeSessionTransition.then(async (): Promise<void> => {
    if (pageUnloading || (refresh && requestedMode !== nextMode)) return;

    if (!nextMode) {
      const previous = activeWorkModeSession;
      activeWorkModeSession = null;
      requestedMode = null;
      if (!previous) return;

      try {
        await journalsApi.recordModeExit(previous.mode, previous.id);
      } catch (error) {
        console.error('Не удалось зафиксировать выход из режима', error);
      }
      return;
    }

    // Сервер закрывает прежний режим этой вкладки только после подтверждения нового.
    const session = await journalsApi.recordModeEntry(nextMode, Boolean(onEntry));
    if (!session?.id) throw new Error('Вход в режим не подтверждён');

    if (pageUnloading) {
      journalsApi.recordModeExitOnUnload(nextMode, session.id);
      return;
    }

    requestedMode = nextMode;
    activeWorkModeSession = { id: session.id, mode: nextMode };
    onEntry?.(session.manualEntryKey);
  });

  modeSessionTransition = transition.catch((): void => undefined);

  return transition;
};

export const closeActiveWorkModeSession = (): Promise<void> =>
  syncModeSession(null);

function notifyModeUnavailable(error?: unknown): void {
  if (error instanceof ConflictError) {
    showMessage('', error.message, 'w');
    return;
  }

  showMessage(
    '',
    'Не удалось проверить доступ к режиму. Повторите попытку.',
    'e'
  );
}

function denyModeEntry(
  from: RouteLocationNormalized,
  error?: unknown
): false | '/' {
  if (from.matched.length) {
    notifyModeUnavailable(error);
    return false;
  }

  // При прямой ссылке показываем сообщение после очистки уведомлений на главной.
  void router.isReady().then(() => notifyModeUnavailable(error));

  return '/';
}

window.addEventListener(SESSION_EXPIRED_EVENT, async (): Promise<void> => {
  activeWorkModeSession = null;
  requestedMode = null;

  const route = router.currentRoute.value;
  if (route.path !== '/') {
    sessionStorage.setItem('redirectUrl', route.fullPath);
    await router.replace('/');
  }

  showMessage('', 'Сеанс завершён. Войдите снова.', 'w');
});

const refreshWorkMode = async (): Promise<void> => {
  if (
    (!requestedMode && !activeWorkModeSession) ||
    pageUnloading ||
    refreshPending
  )
    return;

  refreshPending = true;

  const mode = requestedMode;

  try {
    await syncModeSession(mode, true);
  } catch (error) {
    if (
      error instanceof ConflictError &&
      mode === requestedMode &&
      !pageUnloading
    ) {
      activeWorkModeSession = null;
      requestedMode = null;
      await router.replace('/');
      notifyModeUnavailable(error);
    }
  } finally {
    refreshPending = false;
  }
};

window.setInterval((): void => {
  void refreshWorkMode();
}, 30_000);
window.addEventListener('online', (): void => {
  void refreshWorkMode();
});
document.addEventListener('visibilitychange', (): void => {
  if (document.visibilityState === 'visible') void refreshWorkMode();
});
window.addEventListener('pageshow', (): void => {
  pageUnloading = false;
  void refreshWorkMode();
});
window.addEventListener('pagehide', (): void => {
  pageUnloading = true;
  const session = activeWorkModeSession;
  activeWorkModeSession = null;
  if (session) journalsApi.recordModeExitOnUnload(session.mode, session.id);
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
    routerSseEvents.removeListeners();

    const redirect = to.query.redirect as string | undefined;
    const token = authStore.getAuth?.token;

    if (redirect && token) {
      window.location.href = redirect + '?token=' + token;
      return false;
    }

    const authorization = await isAuth(to, from);

    if (authorization === 'unavailable') {
      if (!isWorkMode(to.meta.workMode)) return true;

      return denyModeEntry(from);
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

router.beforeResolve(async (to, from) => {
  const mode = isWorkMode(to.meta.workMode) ? to.meta.workMode : null;

  try {
    if (mode === 'manual' && isManualEntryRequested(from)) {
      await syncModeSession(mode, false, key => {
        to.meta.manualEntryKey = key ?? null;
      });
    } else {
      await syncModeSession(mode);
    }

    return true;
  } catch (error) {
    return denyModeEntry(from, error);
  }
});

router.afterEach((to: RouteLocationNormalized, _from, failure): void => {
  if (failure) return;

  const title = to.meta.title || to.name;
  nextTick(() => (document.title = String(title) || 'NPO Автоматив'));

  routerSseEvents.updateListener(to.path);
});

export default router;
