import PATH_TO_SERVER from '@/utils/path';
import { Reqi } from '@pksep/reqi';

const serverApi = new Reqi(PATH_TO_SERVER + 'api', {
  credentials: 'include'
});

serverApi.request.use(request => {
  const user = localStorage.getItem('auth')
    ? JSON.parse(localStorage.getItem('auth'))
    : null;

  const id = user?.id || null;

  if (id) {
    request.headers.set('user-id', `${id}`);
  }
  return request;
});

export default serverApi;
