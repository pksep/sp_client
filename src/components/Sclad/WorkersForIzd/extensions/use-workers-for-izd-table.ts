import { IWorkersForIzdTableItem } from '@/components/Sclad/WorkersForIzd/interface';
import { useStockOrderStore } from '@/stores/stock-order';
import { IExtensionDecorators } from '@/utils/extensions/interface';
import { IzdType, ModelStockOrderItem } from '@pksep/zod-shared';
import { isEqual } from 'lodash';
import { reactive } from 'vue';

const useWorkersForIzdTable = (options?: {
  decorators?: IExtensionDecorators & {
    save?: <T extends () => Promise<any>>(calle: T) => () => Promise<void>;
  };
}) => {
  const stockOrderStore = useStockOrderStore();

  const state = reactive<{
    items: IWorkersForIzdTableItem[];
    oldItems: IWorkersForIzdTableItem[];
  }>({
    items: [],
    oldItems: []
  });

  const unmountChange = (id: number, ordered: number): void => {
    const item = state.items.find(item => item.id === id);

    if (item) {
      item.ordered = ordered;
    }
  };

  const fetchWorkersForIzd = async (id: number, type: IzdType) => {
    const func = async (): Promise<void> => {
      const res = await stockOrderStore.fetchStockOrderByObject({
        entityId: id,
        typeObject: type
      });

      state.items = res.map(getWorkersForIzdTableItem);
      state.oldItems = res.map(getWorkersForIzdTableItem);
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const archiveWorkersForIzd = (ids: number[]): void => {
    for (const id of ids) {
      state.items = state.items.filter(item => item.id !== id);
    }
  };

  const fetchDeletedItems = async (ids: number[]): Promise<void> => {
    const promises = [];
    for (const id of ids) {
      promises.push(stockOrderStore.fetchStockOrderItemDelete(id));
    }

    await Promise.all(promises);

    archiveWorkersForIzd(ids);
  };

  const fetchUpdateItems = async (): Promise<void> => {
    if (isEqual(state.items, state.oldItems)) return;

    const promises = [];
    for (const item of state.items) {
      const oldItem = state.oldItems.find(i => i.id === item.id);

      if (!oldItem) continue;
      if (isEqual(item, oldItem)) continue;

      const updateFunc = async (): Promise<ModelStockOrderItem> => {
        return await stockOrderStore.fetchUpdateStockOrderItem({
          id: item.id,
          countShipments: item.ordered + item.countCreate
        });
      };

      promises.push(updateFunc());
    }

    await Promise.all(promises);

    state.oldItems = JSON.parse(JSON.stringify(state.items));
  };

  const handleSave = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      try {
        for (const item of state.items) {
          if (item.ordered < 0) {
            throw new Error('Кол-во в задание не может быть меньше 0');
          }
        }

        await fetchUpdateItems();
      } catch (error) {
        throw new Error(error.message);
      }
    };

    if (options?.decorators?.save) {
      const res = await options.decorators.save(func)();

      return res;
    }

    return await func();
  };

  const getWorkersForIzdTableItem = (
    item: ModelStockOrderItem
  ): IWorkersForIzdTableItem => ({
    id: item.id,
    countCreate: item.count_create,
    ordered: item.count_shipments - item.count_create,
    countShipments: item.count_shipments,
    stockOrder: item.stock_order
  });

  return {
    fetchWorkersForIzd,
    archiveWorkersForIzd,
    fetchDeletedItems,
    handleSave,
    unmountChange,
    state
  };
};

export default useWorkersForIzdTable;
