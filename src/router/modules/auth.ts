import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';

export async function isAuth(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized
): Promise<boolean | string> {
  try {
    const auth = JSON.parse(localStorage.getItem('auth')) || false;

    if (!auth) {
      const authStore = useAuthStore();
      authStore.unAuth();

      if (to.path !== from.path) {
        sessionStorage.setItem('redirectUrl', to.fullPath);
        showMessage('', 'Пользователь не авторизирован', 'e');
        return '/';
      }
      return true;
    }
    return true;
  } catch (err) {
    console.error(err);
    return true;
  }
}
