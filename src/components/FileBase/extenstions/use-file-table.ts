import { getReversDate, ModelDocuments } from '@pksep/zod-shared';

type ModelDocumentsWithDate = ModelDocuments & { updatedAt: Date };

type ExportedModelDocuments = ModelDocuments & {
  number: number;
  date: string;
  styleClass: {
    ban: boolean;
    ava: boolean;
    active?: boolean;
  };
};

type FileTable = {
  returnData: {
    searchString: string;
    body: ExportedModelDocuments[];
  };
  setActiveStyleClass: (
    stateData: ExportedModelDocuments[],
    fileId: string | number
  ) => ExportedModelDocuments[];
};

export const useFileTable = (data: {
  searchData: string;
  filesByParams: ModelDocumentsWithDate[];
}): FileTable => {
  const makeBodyData = (
    files: ModelDocumentsWithDate[]
  ): ExportedModelDocuments[] => {
    return files.map((file, index) => ({
      number: index + 1,
      id: file.id,
      type: file.type || '',
      name: file.name || '',
      date: getReversDate(file.updatedAt).date || '...',
      description: file.description || '',
      styleClass: {
        ban: file.ban,
        ava: file.ava
      },
      ...file
    }));
  };

  const bodyData = makeBodyData(data.filesByParams);

  const setActiveStyleClass = (
    stateData: ExportedModelDocuments[],
    fileId: string | number
  ): ExportedModelDocuments[] => {
    return stateData.map(file => {
      if (file.id === fileId) {
        return {
          ...file,
          styleClass: {
            ...file.styleClass,
            active: true
          }
        };
      } else if (file.id !== fileId) {
        return {
          ...file,
          styleClass: {
            ...file.styleClass,
            active: false
          }
        };
      }
      return file;
    });
  };

  const returnData = {
    searchString: data.searchData,
    body: bodyData
  };

  return {
    returnData,
    setActiveStyleClass
  };
};
