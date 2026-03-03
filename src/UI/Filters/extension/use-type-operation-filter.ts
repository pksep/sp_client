import useOperation from '@/api/operation';
import { IOption } from '@/components/interface';
import { StockOrderType } from '@pksep/zod-shared';
import { reactive } from 'vue';

const useTypeOperationFilter = (type?: StockOrderType) => {
  const { fetchGetAllTypeOperationsStatic, getAllTypeOperations } =
    useOperation();

  const state = reactive<{
    options: IOption<string>[];
  }>({
    options: []
  });

  const setOptions = async (): Promise<void> => {
    if (type) {
      const res = await fetchGetAllTypeOperationsStatic(type);

      state.options = res.map(item => ({
        value: item.name,
        key: String(item.id)
      }));
    } else {
      const res = await getAllTypeOperations(true);

      state.options = res.map(item => ({
        value: item.name,
        key: String(item.id)
      }));
    }
  };

  const reset = (): void => {
    state.options = [];
  };

  return {
    state,
    setOptions,
    reset
  };
};

export default useTypeOperationFilter;
