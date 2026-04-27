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

const getStoredAuth = () => {
  const rawAuth = localStorage.getItem('auth');
  return rawAuth ? JSON.parse(rawAuth) : null;
};

const getCookieOptions = () => ({
  path: '/',
  sameSite: 'lax' as const,
  maxAge: 86400,
  secure: window.location.protocol === 'https:'
});

const syncAccessTokenCookie = (auth: { token?: string } | null) => {
  if (auth?.token) {
    cookies.set('access_token', auth.token, getCookieOptions());
    return;
  }

  cookies.remove('access_token', {
    path: '/'
  });
};

const initialAuth = getStoredAuth();
syncAccessTokenCookie(initialAuth);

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
            message:
              res.message ||
              'Введены неверные данные или удаленное подключение отсутствует'
          };
        }

        const auth = res;

        if (auth && !auth.id) {
          return {
            status: res.status,
            message: auth.message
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
        const prefixRegex = new RegExp(`^('Error:')\\s*`, 'i');
        const message = error.message.replace(prefixRegex, '');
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
      syncAccessTokenCookie(auth);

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
      syncAccessTokenCookie(null);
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
