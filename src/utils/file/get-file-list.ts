import { isArray } from 'lodash';

const getFileList = (file: File[] | File): FileList => {
  const dataTransfer = new DataTransfer();
  if (isArray(file)) {
    file.forEach(file => {
      dataTransfer.items.add(file); // Добавляем файл в DataTransfer
    });
  } else {
    dataTransfer.items.add(file); // Добавляем файл в DataTransfer
  }

  return dataTransfer.files; // Возвращаем новый FileList
};

export default getFileList;
