import { inject, type InjectionKey, type Ref } from 'vue';
import type { Reqi } from '@pksep/reqi';
import serverApi, { createServerApi } from '@/utils/api/server-api';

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
  const api = createServerApi();

  api.request.use(request => {
    if (grant?.value) request.headers.set('X-Factory-Access', grant.value);

    return request;
  });

  return api;
}
