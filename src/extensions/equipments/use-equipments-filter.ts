import useEquipment from '@/api/equipment';
import { IOption } from '@/components/interface';
import useFilters from '@/extensions/filters/use-filter';
import { showMessage } from '@/utils';
import { ModelEquipment } from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';

const useEquipemntesFilter = (
  typeOperationId?: number | number[],
  options?: {
    equipmentIds?: string[];
  }
) => {
  const { fetchAllEquipment, fetchEquipmentPaginate } = useEquipment();
  const { setQueries } = useFilters();

  const state = reactive<{
    options: IOption<string>[];
    optionsByTypeOperationId: Record<number, IOption<string>[]>;
    equipments: ModelEquipment[];
    equipmentsByTypeOperationId: Record<number, ModelEquipment[]>;
    equipmentIds: string[];
    searchString: string;
    page: number;
    pageByTypeOperationId: Record<number, number>;
    totalCount: number;
    totalCountByTypeOperationId: Record<number, number>;
    isCanFetch: boolean;
  }>({
    equipmentIds: options?.equipmentIds || [],
    options: [],
    optionsByTypeOperationId: {},
    equipments: [],
    equipmentsByTypeOperationId: {},
    searchString: '',
    page: 0,
    pageByTypeOperationId: {},
    totalCount: 0,
    totalCountByTypeOperationId: {},
    isCanFetch: true
  });

  // Отслеживаем изменения поисковой строки
  watch([() => state.searchString], () => {
    state.page = 0;

    nextTick(() => {
      loadEquipmentForFilter();
    });
  });

  // Отслеживаем изменения выбора оборудования, для сохранение в query
  watch(
    () => state.equipmentIds,
    () => {
      setPath();
    }
  );

  /**
   * Подгружает оборудование для фильтра по оборудованию
   */
  const loadEquipmentForFilter = async (
    typeOperationIdFunc?: number | number[]
  ): Promise<void> => {
    try {
      if (!state.isCanFetch) return;
      state.isCanFetch = false;
      let res;

      const typeOperationIdBlock = typeOperationIdFunc || typeOperationId;

      // Если ищем по определенному типу операции
      if (typeOperationIdBlock && typeof typeOperationIdBlock === 'number') {
        res = await fetchEquipmentPaginate({
          page: typeOperationIdFunc
            ? state.pageByTypeOperationId[typeOperationIdBlock] || 0
            : state.page,
          searchString: state.searchString,
          typeOperationId: typeOperationIdBlock
        });

        state.options = state.options.concat(getOptions(res.rows));

        state.optionsByTypeOperationId[typeOperationIdBlock] =
          state.optionsByTypeOperationId?.[typeOperationIdBlock]?.concat(
            getOptions(res.rows)
          ) || getOptions(res.rows);

        state.totalCount = res.count;
        state.totalCountByTypeOperationId[typeOperationIdBlock] = res.count;
        state.equipments = state.equipments.concat(res.rows);

        state.equipmentsByTypeOperationId[typeOperationIdBlock] =
          state.equipmentsByTypeOperationId?.[typeOperationIdBlock]?.concat(
            res.rows
          ) || res.rows;
      } else if (typeOperationIdBlock && Array.isArray(typeOperationIdBlock)) {
        for (const typeoperationid of typeOperationIdBlock) {
          async () => {
            res = await fetchEquipmentPaginate({
              page: state.page,
              searchString: state.searchString,
              typeOperationId: typeoperationid
            });

            state.optionsByTypeOperationId[typeoperationid] =
              state.optionsByTypeOperationId[typeoperationid] || [];

            state.totalCountByTypeOperationId[typeoperationid] = res.count;
            state.equipmentsByTypeOperationId[typeoperationid] =
              state.equipmentsByTypeOperationId[typeoperationid].concat(
                res.rows
              );
          };
        }
      } else {
        res = await fetchAllEquipment();
        state.options = getOptions(res);

        state.equipments = state.equipments = res;
      }
    } catch (error) {
      showMessage('', error.message, 'e');
    } finally {
      state.isCanFetch = true;
    }
  };

  /**
   * Возвращает массив опций для фильтра
   * @param equipments
   * @returns
   */
  const getOptions = (equipments: ModelEquipment[]): IOption<string>[] => {
    return equipments.map(item => ({
      key: String(item.id),
      value: item.name
    }));
  };

  /**
   * Функция пагинации для подгрузки данных
   * @returns
   */
  const paginate = async (typeOperationId?: number): Promise<void> => {
    if (typeOperationId) {
      if (
        state.optionsByTypeOperationId?.[typeOperationId]?.length &&
        state.optionsByTypeOperationId[typeOperationId].length >=
          state.totalCountByTypeOperationId[typeOperationId]
      )
        return;
    } else if (state.options.length >= state.totalCount) return;

    if (typeOperationId) {
      if (state.pageByTypeOperationId[typeOperationId] !== undefined) {
        state.pageByTypeOperationId[typeOperationId]++;
      } else {
        state.pageByTypeOperationId[typeOperationId] = 0;
      }
    } else {
      state.page++;
    }

    loadEquipmentForFilter(typeOperationId);
  };

  /**
   * Сбросывает параметров
   */
  const resetParams = (): void => {
    state.searchString = '';
    state.page = 0;
    state.options = [];
    state.equipments = [];
  };

  /**
   * Устанавливает query в путь
   */
  const setPath = (): void => {
    const equipmentIds = state.equipmentIds
      ? state.equipmentIds.map(String)
      : undefined;

    setQueries({
      equipmentIdsFilter: equipmentIds
    });
  };

  /**
   * Возвращает модель оборудования по id
   * @param id
   * @returns
   */
  const getEquipmentById = (
    id: string | number
  ): ModelEquipment | undefined => {
    id = +id;
    return state.equipments.find(equipment => equipment.id === id);
  };

  return {
    state,
    loadEquipmentForFilter,
    resetParams,
    paginate,
    getEquipmentById
  };
};

export default useEquipemntesFilter;
