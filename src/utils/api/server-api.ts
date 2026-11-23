import PATH_TO_SERVER, { DIRECT_PATH_TO_SERVER } from '@/utils/path';
import { Reqi } from '@pksep/reqi';
import { workModeTabId } from '@/utils/work-mode-tab';

const attachUserIdHeader = request => {
  const user = localStorage.getItem('auth')
    ? JSON.parse(localStorage.getItem('auth'))
    : null;

  const id = user?.id || null;

  if (id) {
    request.headers.set('user-id', `${id}`);
    request.headers.set('x-work-mode-tab', workModeTabId);
  }
  return request;
};

export const createServerApi = (basePath = PATH_TO_SERVER) => {
  const api = new Reqi(basePath + 'api', {
    credentials: 'include'
  });

  api.request.use(attachUserIdHeader);

  return api;
};

const serverApi = createServerApi();

export const directServerApi = createServerApi(DIRECT_PATH_TO_SERVER);

export default serverApi;
