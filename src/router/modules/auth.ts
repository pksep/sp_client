import { observerRoutes } from '@/components/Users/constants/roles';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';
import { RouteLocationNormalized } from 'vue-router';
import { isWorkMode, useSystemSettingsStore } from '@/stores/system-settings';

export async function isAuth(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized
): Promise<boolean | string> {
  try {
    const authStore = useAuthStore();
    const hadAuth = Boolean(authStore.getAuth || localStorage.getItem('auth'));
    const authStatus = await authStore.checkAuth();

    if (authStatus === 'unavailable') return 'unavailable';

    if (authStatus === 'unauthenticated') {
      if (to.fullPath !== '/') {
        sessionStorage.setItem('redirectUrl', to.fullPath);
      }

      if (hadAuth || (to.path !== '/' && to.path !== from.path)) {
        showMessage('', 'Пользователь не авторизирован', 'e');
      }

      return to.path === '/' ? true : '/';
    }

    const requiresAdmin = to.matched.some(route => route.meta?.requiresAdmin);

    const allowed = authStore.isObserver
      ? observerRoutes.has(String(to.name))
      : !requiresAdmin || authStore.isAdmin;

    if (!allowed) {
      showMessage('', 'Недостаточно прав для доступа к разделу', 'e');
      return '/';
    }

    const routeWorkMode = to.matched
      .map(route => route.meta?.workMode)
      .find(isWorkMode);

    if (routeWorkMode) {
      const systemSettingsStore = useSystemSettingsStore();
      await systemSettingsStore.fetchCurrent({ force: true });

      const selectedWorkMode = systemSettingsStore.getWorkMode;
      if (selectedWorkMode && selectedWorkMode !== routeWorkMode) {
        showMessage('', 'Недоступно для выбранного режима работы', 'e');
        return '/';
      }
    }

    return true;
  } catch (err) {
    console.error(err);
    return 'unavailable';
  }
}
