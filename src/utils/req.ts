import { showMessage } from '@/utils/';
import PATH_TO_SERVER, { DIRECT_PATH_TO_SERVER } from '@/utils/path';
import { addFieldByCondition, decompressJson } from '@pksep/zod-shared';
import { parse } from 'content-type';
import Cookies from 'universal-cookie';

export interface IReqOptions extends RequestInit {
  query?: any;
}

window.REQUEST_STATE = [];
const cookies = new Cookies(null, { path: '/', sameSite: 'lax' });
const isAbsoluteUrl = (path: string) => /^https?:\/\//i.test(path);

const buildRequestUrl = (basePath: string, path: string) =>
  isAbsoluteUrl(path) ? path : `${basePath}${path}`;

async function requestWithBase(
  basePath: string,
  path: string,
  options: IReqOptions = {}
) {
  const defaultOptions: RequestInit = {
    credentials: 'include'
  };
  const user = localStorage.getItem('auth')
    ? JSON.parse(localStorage.getItem('auth'))
    : null;

  const id = user?.id || null;

  // Объединяем с пользовательскими настройками
  options = {
    ...defaultOptions,
    ...options
  };

  // Если есть кастомные headers, создаем Headers объект

  options.headers = new Headers({
    ...addFieldByCondition(options.headers, options.headers),
    ...addFieldByCondition(id, { 'user-id': `${id}` })
  });

  if (options.query) {
    path = `${path}?` + new URLSearchParams(options.query).toString();
    delete options.query;
  }

  const newRequest = fetch(buildRequestUrl(basePath, path), options);

  newRequest.catch((err: Error) => {
    if (err.name !== 'AbortError') {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }
  });

  window.REQUEST_STATE.push(newRequest);
  const result = await newRequest;
  if (!result.ok && result.statusText == 'Unauthorized') {
    console.debug("!result.ok && result.statusText == 'Unauthorized'");
    localStorage.removeItem('auth');
    localStorage.removeItem('roleAssets');
    cookies.remove('access_token', {
      path: '/'
    });

    return result;
  }

  setTimeout(() => window.watchRequest(newRequest), 1000);

  if (options.method === 'head' || options.method === 'HEAD') {
    if (!result.ok) return false;
    return true;
  }

  const encoding = result.headers.get('Content-Encoding');

  if (encoding === 'lz-string') {
    const compressedData = await result.text();
    const decompressedData = decompressJson(compressedData);
    const parsedData = JSON.parse(decompressedData);

    if (!result.ok) {
      showMessage(
        '',
        parsedData?.message || 'Произошла ошибка при запросе',
        'e'
      );

      return;
    }

    return parsedData;
  }

  if (!result.ok) return null;

  // Получаем тип возвращаемого контента
  const type = parse(result.headers.get('Content-Type') || 'text/html');

  // Если тип json, то возвращаем json
  if (type.type === 'application/json') {
    return result.json ? await result?.json() : result;

    // возвращаем blob формат
  } else if (type.type === 'application/octet-stream') {
    return result.blob ? await result?.blob() : result;

    // Возраваем formData
  } else if (type.type === 'multipart/form-data') {
    return result.formData ? await result?.formData() : result;

    // в остальных случаях поулчаем text
  } else {
    return result.text ? await result?.text() : result;
  }
}

export default async function Req(path: string, options: IReqOptions = {}) {
  return requestWithBase(PATH_TO_SERVER, path, options);
}

/**
 * Возвращает обработанный, приведенный к json тип
 * @param {*} path
 * @param {*} options
 * @returns
 */
export async function Reqi(path: string, options: IReqOptions = {}) {
  const res = await Req(path, options);
  return res ? res : null;
}

export async function ReqDirect(path: string, options: IReqOptions = {}) {
  return requestWithBase(DIRECT_PATH_TO_SERVER, path, options);
}

export async function ReqiDirect(path: string, options: IReqOptions = {}) {
  const res = await ReqDirect(path, options);
  return res ? res : null;
}

window.watchRequest = request => {
  request.then(() => {
    window.REQUEST_STATE.shift();
    if (window.REQUEST_STATE.length == 0) {
      // all request load!
      const elem = new Event('watchRequest', { bubbles: true });
      document.dispatchEvent(elem);
    }
  });
};

export function ReqSse(path) {
  const eventSource = new EventSource(buildRequestUrl(PATH_TO_SERVER, path));
  return eventSource;
}

export function ReqSseDirect(path) {
  const eventSource = new EventSource(
    buildRequestUrl(DIRECT_PATH_TO_SERVER, path)
  );
  return eventSource;
}
