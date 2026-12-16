import serverApi from '@/utils/api/server-api';
import { defineStore } from 'pinia';
import Cookies from 'universal-cookie';
import type { IUserData } from '@/stores/interfaces/users';
import { clearFactorySession } from '@/utils/factory-session';
import {
  isAdminRole,
  isOperatorRole,
  UserRole
} from '@/components/Users/constants/roles';

interface ILoginAuthData {
  serviceNumber: string;
  password: string;
  saveSession?: boolean;
}

interface IMessageType {
  status: number;
  message: string;
}

interface ISessionType {
  id: number;
  serviceNumber: string;
  login: string;
}

export type AuthCheckResult =
  | 'authenticated'
  | 'unauthenticated'
  | 'unavailable';

const cookies = new Cookies(null, { path: '/', sameSite: 'lax' });

const clearStoredAuth = (): void => {
  clearFactorySession();
  localStorage.removeItem('auth');
  localStorage.removeItem('roleAssets');
  cookies.remove('access_token', { path: '/' });
};

const getErrorMessage = (
  error: unknown,
  fallback = 'Произошла ошибка при авторизации'
): string => {
  if (!error) return fallback;

  if (typeof error === 'string') return error;

  if (Array.isArray(error)) {
    return error
      .map(item => getErrorMessage(item, ''))
      .filter(Boolean)
      .join(', ');
  }

  if (typeof error === 'object') {
    const errorObject = error as Record<string, unknown>;
    const candidates = [
      (errorObject.response as Record<string, unknown> | undefined)?.data,
      errorObject.data,
      errorObject.message,
      errorObject.error,
      errorObject.response
    ];

    for (const candidate of candidates) {
      const message = getErrorMessage(candidate, '');
      if (message && message !== '[object Object]') return message;
    }

    return fallback;
  }

  return String(error);
};

const getStoredAuth = () => {
  const rawAuth = localStorage.getItem('auth');

  if (!rawAuth) return null;

  try {
    const auth = JSON.parse(rawAuth);
    return auth && typeof auth === 'object' ? auth : null;
  } catch {
    clearStoredAuth();
    return null;
  }
};

export const useAuthStore = defineStore('auth', {
  state: () => ({
    _auth: getStoredAuth(),
    _sessionHistory: null
  }),
  getters: {
    getAuth: state => state._auth,
    getSessionHistory: state => state._sessionHistory,
    isAdmin: state => isAdminRole(state._auth?.role),
    isObserver: state => state._auth?.role === UserRole.observer,
    isOperator: state => isOperatorRole(state._auth?.role)
  },
  actions: {
    /**
     * @param data
     * @returns
     */
    async loginAuth(data: ILoginAuthData): Promise<IMessageType> {
      try {
        const res = await serverApi.post(`/auth/login`, data, {
          parsed: true
        });

        if (!res.id && res.status !== 201) {
          return {
            status: 401,
            message: getErrorMessage(
              res.message || res,
              'Введены неверные данные или удаленное подключение отсутствует'
            )
          };
        }

        const auth = res;

        if (auth && !auth.id) {
          return {
            status: res.status,
            message: getErrorMessage(auth.message)
          };
        }

        if (auth.id) {
          this.updateAuth({ auth }, data.saveSession);
          return {
            status: 201,
            message: 'Пользователь авторизован'
          };
        }
        return {
          status: res.status,
          message: 'Произошла ошибка при авторизации'
        };
      } catch (error) {
        const prefixRegex = /^Error:\s*/i;
        const message = getErrorMessage(error).replace(prefixRegex, '');
        return {
          status: 500,
          message: message
        };
      }
    },
    async checkAuth(): Promise<AuthCheckResult> {
      const auth = getStoredAuth();

      if (!auth?.id || !auth?.token) {
        this.unAuth();
        return 'unauthenticated';
      }

      try {
        const res = await serverApi.post(
          `/auth/check`,
          { token: auth.token },
          { parsed: true }
        );

        if (res?.ok && Number(res.user?.id) === Number(auth.id)) {
          if (getStoredAuth()?.token !== auth.token) return this.checkAuth();

          this._auth = {
            ...auth,
            ...res.user,
            token: auth.token
          };
          localStorage.setItem('auth', JSON.stringify(this._auth));
          return 'authenticated';
        }
      } catch (error) {
        if ((error as { status?: number })?.status !== 401) {
          return 'unavailable';
        }
      }

      if (getStoredAuth()?.token !== auth.token) return this.checkAuth();

      this.unAuth();
      return 'unauthenticated';
    },
    updateAuth({ auth }, saveSession = false): void {
      if (!auth) {
        this.unAuth();
        return;
      }
      if (this._auth?.token !== auth.token) clearFactorySession();
      this._auth = auth;
      localStorage.setItem('auth', JSON.stringify(auth));

      if (saveSession) {
        this._sessionHistory = {
          id: auth.id,
          serviceNumber: auth.serviceNumber,
          login: auth.login,
          image: auth.image
        };
        cookies.set(`userSession-${auth.id}`, this._sessionHistory, {
          maxAge: 86400
        });
      }
    },
    syncUserProfile(user: IUserData): void {
      const { id, serviceNumber, login, image, initial, role } = user;
      const session = { id, serviceNumber, login, image };
      const sessionKey = `userSession-${id}`;

      if (cookies.get(sessionKey)) {
        cookies.set(sessionKey, session, { maxAge: 86400 });
      }

      if (this._sessionHistory?.id === id) {
        this._sessionHistory = session;
      }

      const auth = getStoredAuth();

      if (!auth?.token || auth.id !== id || auth.token !== this._auth?.token) {
        return;
      }

      this.updateAuth({ auth: { ...auth, ...session, initial, role } });
    },
    unAuth(): void {
      this._auth = null;
      clearStoredAuth();
    },
    removeSession(id: number): void {
      this._sessionHistory = null;
      cookies.remove(`userSession-${id}`);
    },
    async logout(): Promise<void> {
      try {
        await serverApi.post('/auth/logout', {}, { parsed: true });
      } catch (error) {
        if ((error as { status?: number })?.status !== 401) throw error;
      }

      this.unAuth();
    },
    getSessions(): ISessionType[] {
      const allCookies = cookies.getAll();
      if (!allCookies) return [];

      const objectCookies: Record<string, ISessionType> = allCookies;

      if (!objectCookies) return [];

      const regex = /^userSession-\d+$/;
      const validSessions: ISessionType[] = [];

      for (const [key, value] of Object.entries(objectCookies)) {
        if (regex.test(key)) {
          if (
            value &&
            typeof value.id === 'number' &&
            typeof value.login === 'string' &&
            typeof value.serviceNumber === 'string'
          ) {
            validSessions.push(value as ISessionType);
          }
        }
      }
      return validSessions;
    },
    getSession(id: number): void {
      if (cookies.get(`userSession-${id}`))
        this._sessionHistory = cookies.get(`userSession-${id}`);
    }
  }
});
