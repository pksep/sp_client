const normalizePath = (path?: string) =>
  path ? `${String(path).replace(/\/+$/, '')}/` : '';

const currentOriginPath = `${window.location.protocol}//${window.location.host}/`;
const directOriginPath =
  normalizePath(import.meta.env.VITE_PATH_TO_SERVER) || currentOriginPath;

const shouldUseCurrentOrigin =
  (import.meta.env.DEV && import.meta.env.VITE_USE_DEV_PROXY === 'true') ||
  (import.meta.env.PROD && import.meta.env.VITE_IS_SERVER === 'true');

const PATH_TO_SERVER = shouldUseCurrentOrigin
  ? currentOriginPath
  : directOriginPath;

let pathTOFileCDN = `${import.meta.env.VITE_PATH_TO_FILE_CDN}/`;

// Если не задан жесткий путь к изображениям, то берем hostname и имя пакета
if (!import.meta.env.VITE_PATH_TO_FILE_CDN) {
  pathTOFileCDN = `${window.location.protocol}//${window.location.hostname}/${import.meta.env.VITE_MINIO_PACKET_NAME}/`;
}

const PATH_TO_FILE_CDN = pathTOFileCDN;
const DEFAULT_AVATAR = '/img/avatar.svg';

console.log('import.meta.env.PROD: ', import.meta.env.PROD);
console.log('PATH_TO_SERVER: ', PATH_TO_SERVER);
console.log('PATH_TO_FILE_CDN: ', PATH_TO_FILE_CDN);
console.log('import.meta.env.VITE_IS_SERVER', import.meta.env.VITE_IS_SERVER);

export { PATH_TO_FILE_CDN, DEFAULT_AVATAR };
export { directOriginPath as DIRECT_PATH_TO_SERVER };

export default PATH_TO_SERVER;
