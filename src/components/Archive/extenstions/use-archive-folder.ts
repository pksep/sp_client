import { reactive } from 'vue';

import type { TableHeaderItem } from '@/utils/types/types';
import type {
  TableBodyItem,
  ITable
} from '@/components/Archive/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getUserRoleLabel } from '@/components/Users/constants/roles';

interface IArchiveTableState extends ITable {
  open: boolean;
  searchString: string;
  parameter: number | null;
  count: null | number;
}

interface IDataType<T> {
  type: ActionEntityTypes;
  header: TableHeaderItem[];
  body: T[];
}

export const useArchiveTable = <T>(): {
  state: IArchiveTableState;
  processTableData: (data: IDataType<T>) => void;
  openModal: <T extends { id: number }>(id?: T) => void;
  closeModal: () => void;
} => {
  const state = reactive<IArchiveTableState>({
    searchString: '',
    open: false,
    parameter: null,
    body: [],
    count: null,
    header: []
  });

  const processTableData = (data: IDataType<T>): void => {
    const headers = [...data.header, { label: 'id' }];
    const body = data.body.map((item, inx) => {
      const bodyItem: TableBodyItem = {};

      headers.forEach(header => {
        switch (header.label) {
          case 'roleName':
            bodyItem[header.label] = getUserRoleLabel(item['role']);
            break;
          case 'updatedAt':
            bodyItem[header.label] = getLocalDateAndTime(item['updatedAt']);
            break;
          case 'type':
            if (data.type === ActionEntityTypes.instrument) {
              bodyItem[header.label] = item['instrumentType']?.name ?? '';
            } else if (data.type === ActionEntityTypes.material) {
              bodyItem[header.label] = item['typeMaterial']?.name ?? '';
            } else {
              bodyItem[header.label] = item[header.label];
            }
            break;
          default:
            bodyItem[header.label] = item[header.label];
            break;
        }
      });

      bodyItem['number'] = inx + 1;

      return bodyItem;
    });

    state.body = body;
    state.count = body.length;
    state.header = [{ label: 'number' }, ...data.header];
  };

  const openModal = <T extends { id: number }>(item: T): void => {
    state.parameter = item?.id;
    state.open = true;
  };

  const closeModal = () => {
    state.open = false;
    state.parameter = null;
  };

  return {
    state,
    processTableData,
    openModal,
    closeModal
  };
};
