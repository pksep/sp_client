import { inject, type InjectionKey, type Ref } from 'vue';
import type { Reqi } from '@pksep/reqi';
import serverApi, { createServerApi } from '@/utils/api/server-api';
import { clearFactorySession, readFactoryGrant } from '@/utils/factory-session';
import { useAuthStore } from '@/stores/auth';

export const factoryGrantKey: InjectionKey<Ref<string>> = Symbol(
  'factorySettingsGrant'
);

export async function unlockFactorySettings(password: string): Promise<string> {
  const response = await serverApi.post('/auth/factory-access', { password });
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== 'object' ||
    !('grant' in body) ||
    typeof body.grant !== 'string' ||
    !body.grant
  ) {
    throw new Error('Сервер не подтвердил доступ');
  }

  return body.grant;
}

export function useFactorySettingsApi(): Reqi {
  const grant = inject(factoryGrantKey);
  const auth = useAuthStore();
  const sessionToken = auth.getAuth?.token;
  const clientGrant = grant?.value;
  const api = createServerApi();

  api.request.use(request => {
    if (clientGrant && grant?.value === clientGrant && sessionToken === auth.getAuth?.token) {
      request.headers.set('X-Factory-Access', clientGrant);
    }

    return request;
  });

  api.response.use(response => {
    if (
      response.status === 403 &&
      clientGrant && grant?.value === clientGrant &&
      sessionToken === auth.getAuth?.token
    ) {
      if (readFactoryGrant(sessionToken) === grant.value) clearFactorySession();
      grant.value = '';
    }

    return response;
  });

  return api;
}
