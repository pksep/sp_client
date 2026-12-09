import PATH_TO_SERVER, { DIRECT_PATH_TO_SERVER } from '@/utils/path';
import { Reqi } from '@pksep/reqi';
import { attachServerSession, checkServerSession } from './server-session';

export const createServerApi = (basePath = PATH_TO_SERVER): Reqi => {
  const api = new Reqi(basePath + 'api', {
    credentials: 'include'
  });

  api.request.use(attachServerSession);
  api.response.use(checkServerSession);

  return api;
};

const serverApi = createServerApi();

export const directServerApi = createServerApi(DIRECT_PATH_TO_SERVER);

export default serverApi;
