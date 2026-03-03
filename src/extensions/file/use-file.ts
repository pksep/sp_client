import imageApi from '@/utils/api/image-api';
import { isClientError, isNotFoundError } from '@pksep/reqi';

const useFile = () => {
  /**
   * Возвращает путь до файла по наменованию файла
   * @param filePath
   * @returns
   */

  /**
   * Вызывает скачивание файла
   * @param filePath
   * @returns
   */
  const downloadFile = async (
    filePath: string,
    name?: string
  ): Promise<void> => {
    try {
      if (filePath === '') {
        return;
      }

      const response = await imageApi.get(filePath);

      const blob = await response.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name || filePath || 'downloaded-file';
      a.click();

      URL.revokeObjectURL(filePath); // Освобождаем память
    } catch (error) {
      if (isClientError(error)) {
        return;
      }

      throw error;
    }
  };

  // Возвращает путь до файла в minio
  const getLoadFile = async (url: string): Promise<string | null> => {
    try {
      const isExist = await imageApi.head(url);
      if (!isExist.ok) {
        return null;
      }

      return isExist.url;
    } catch (error) {
      if (isNotFoundError(error)) {
        return null;
      }

      throw error;
    }
  };

  return { downloadFile, getLoadFile };
};

export default useFile;
