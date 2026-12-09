import { useAuthStore } from '@/stores/auth';
import PATH_TO_SERVER, { DIRECT_PATH_TO_SERVER } from '@/utils/path';
import { workModeTabId } from '@/utils/work-mode-tab';

const apiRoots = [PATH_TO_SERVER, DIRECT_PATH_TO_SERVER].map(
  base => new URL('api/', new URL(base, window.location.origin)).href
);

export const SESSION_EXPIRED_EVENT = 'server-session-expired';

let pendingCheck: { token: string; done: Promise<void> } | undefined;

function isServerApi(url: string): boolean {
  return apiRoots.some(root => url.startsWith(root));
}

export function attachServerSession(request: Request): Request {
  if (!isServerApi(request.url)) return request;

  const auth = useAuthStore().getAuth;
  if (
    auth?.id &&
    auth.token &&
    !new URL(request.url).pathname.endsWith('/auth/login')
  ) {
    request.headers.set('Authorization', `Bearer ${auth.token}`);
    request.headers.set('user-id', String(auth.id));
    request.headers.set('x-work-mode-tab', workModeTabId);
  }

  return request;
}

export async function checkServerSession(
  response: Response
): Promise<Response> {
  if (response.status !== 401 || !isServerApi(response.url)) return response;
  if (/\/auth\/(?:login|logout|check)$/.test(new URL(response.url).pathname))
    return response;

  const store = useAuthStore();
  const token = store.getAuth?.token;
  if (!token) return response;

  // Запоздалый ответ от предыдущего сеанса не должен завершать новый вход.
  if (pendingCheck?.token !== token) {
    const done = store
      .checkAuth()
      .then(status => {
        if (status === 'unauthenticated' && !store.getAuth) {
          window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
        }
      })
      .finally(() => {
        if (pendingCheck?.token === token) pendingCheck = undefined;
      });
    pendingCheck = { token, done };
  }

  await pendingCheck.done;
  return response;
}
