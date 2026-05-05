import serverApi from '@/utils/api/server-api';
import { defineStore } from 'pinia';
import Cookies from 'universal-cookie';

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

const cookies = new Cookies(null, { path: '/', sameSite: 'lax' });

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
  return rawAuth ? JSON.parse(rawAuth) : null;
};

const initialAuth = getStoredAuth();

export const useAuthStore = defineStore('auth', {
  state: () => ({
    _auth: initialAuth,
    _sessionHistory: null
  }),
  getters: {
    getAuth: state => state._auth,
    getSessionHistory: state => state._sessionHistory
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
    updateAuth({ auth }, saveSession = false): void {
      if (!auth) this.unAuth();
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
    unAuth(): void {
      this._auth = null;
      localStorage.removeItem('auth');
    },
    removeSession(id: number): void {
      this._sessionHistory = null;
      cookies.remove(`userSession-${id}`);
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
