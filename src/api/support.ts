import serverApi from '@/utils/api/server-api';
import { useAuthStore } from '@/stores/auth';
import type { SupportWidgetSession } from '@/components/SupportChat/interfaces';

/** Получает доступ к закреплённому чату после проверки сессии сервером пресса. */
export const getSupportSession = async (
  signal: AbortSignal
): Promise<SupportWidgetSession> => {
  const token = useAuthStore().getAuth?.token;
  const response = await serverApi.post<Response>(
    '/support/session',
    {},
    {
      parsed: false,
      requset: {
        signal,
        ...(typeof token === 'string' && token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {})
      }
    }
  );
  const data: unknown = await response.json();

  if (!response.ok) {
    const message =
      data &&
      typeof data === 'object' &&
      'message' in data &&
      typeof data.message === 'string'
        ? data.message
        : 'Не удалось подключиться к поддержке. Попробуйте ещё раз.';

    throw new Error(message);
  }

  if (!data || typeof data !== 'object')
    throw new Error('Не удалось открыть поддержку');

  const session = data as SupportWidgetSession;

  if (
    !/^[\w-]{1,100}$/.test(session.siteId) ||
    !/^[a-f0-9]{64}$/.test(session.sessionToken) ||
    typeof session.widgetUrl !== 'string' ||
    typeof session.serviceUrl !== 'string'
  )
    throw new Error('Не удалось открыть поддержку');

  return session;
};
