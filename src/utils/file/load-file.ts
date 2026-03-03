type LoadFile = {
  (file: File): void;
  (blob: Blob, name: string): void;
};

/**
 * @overload
 * @param {File} file
 * @returns {void}
 */
/**
 * @overload
 * @param {Blob} Blob
 * @param {string} [name]
 * @returns {void}
 */

/**
 * Функция загружающая файл
 * @param blobOrFile
 * @param name
 */
/**
 * @TODO
 *  Нужно обязательно получать оригинальное имя из Content-Disposition
 *  И делать это везде где загружается файл!
 *  Потому что через это поле мы передаем оригинальное название а не uuid
 *
 * // Извлекаем оригинальное имя из Content-Disposition
 * const disposition = response.headers.get('content-disposition') || '';
 * const filenameMatch = /filename\*?="?([^;"\n]+)"?/.exec(disposition);
 * const filename = filenameMatch ? decodeURIComponent(filenameMatch[1]) : url.split('/').pop();
 *
 */
const loadFile: LoadFile = (blobOrFile: Blob | File, name?: string): void => {
  const url = window.URL.createObjectURL(blobOrFile);
  const link = document.createElement('a');

  link.href = url;
  if (blobOrFile instanceof File) {
    link.download = blobOrFile.name;
  } else {
    link.download = name;
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export default loadFile;
