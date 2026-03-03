import { TRecourceEntity } from '@/components/Recources/interface/interface';
import useSwitch from '@/extensions/use-switch';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useMaterialStore } from '@/stores/material';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, toValue, watch } from 'vue';

const useRecourcesEntityTable = (
  filters: {
    type: () => EnumEntityDeliveryItem;
    instance?: () => InstansMaterial | InstansTypeInstrument;
  },
  options?: IExtenstionOptions,
  isLoadEntity: boolean = true
) => {
  const materialStore = useMaterialStore();
  const instumentStore = useInstrumentStore();
  const equipmentStore = useEquipmentStore();
  const inventaryStore = useInventaryStore();

  const { getAllMaterials, getMaterialCount } = storeToRefs(materialStore);
  const { allInstruments, allInstrumentCount } = storeToRefs(instumentStore);
  const { allEquipment, allEquipmentCount } = storeToRefs(equipmentStore);
  const { getInventary, getInventaryCount } = storeToRefs(inventaryStore);

  const { types: switchMaterialTypes, handleSwitch: handleSwitchMaterial } =
    useSwitch([
      {
        label: 'Все',
        value: InstansMaterial.all
      },
      {
        label: 'Материалы для деталей',
        value: InstansMaterial.parts
      },
      {
        label: 'Покупные детали',
        value: InstansMaterial.purchased
      },
      {
        label: 'Расходные материалы',
        value: InstansMaterial.consumable
      }
    ]);

  const { types: switchInstrumentTypes, handleSwitch: handleSwitchInstrument } =
    useSwitch([
      {
        label: 'Все',
        value: InstansTypeInstrument.all
      },
      {
        label: 'Инструмент',
        value: InstansTypeInstrument.tools
      },
      {
        label: 'Оснастка',
        value: InstansTypeInstrument.accessories
      },
      {
        label: 'Материальный инструмент',
        value: InstansTypeInstrument.measuringTools
      }
    ]);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    items: TRecourceEntity[];
    selectedTypeId: number | null;
    selectedSubtypeId: number | null;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    items: [],
    selectedTypeId: null,
    selectedSubtypeId: null
  });

  watch(
    [
      () => state.searchString,
      () => state.selectedTypeId,
      () => state.selectedSubtypeId
    ],
    async () => {
      clearPagination();
      await fetchRecourceEntity();
    }
  );

  watch([() => toValue(filters.type)], async () => {
    state.selectedSubtypeId = null;
    state.selectedTypeId = null;
    clearPagination();
    await fetchRecourceEntity();
  });

  watch([() => toValue(filters.instance)], async () => {
    state.selectedTypeId = null;
    state.selectedSubtypeId = null;
    clearPagination();
    await fetchRecourceEntity();
  });

  /**
   *
   * @returns
   */
  const fetchRecourceEntity = async (): Promise<void> => {
    if (!isLoadEntity) return;
    const func = async (): Promise<void> => {
      let res = [];

      switch (toValue(filters.type)) {
        case EnumEntityDeliveryItem.material:
          await materialStore.fetchGetAllMaterialsPagination({
            instans: toValue(filters.instance),
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = getAllMaterials.value;
          break;

        case EnumEntityDeliveryItem.equipment:
          await equipmentStore.fetchEquipmentPagination({
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = allEquipment.value;
          break;

        case EnumEntityDeliveryItem.instrument: {
          const instans: InstansTypeInstrument = toValue(
            filters.instance
          ) as InstansTypeInstrument;

          await instumentStore.fetchAllInstrumentPagination({
            instans,
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = allInstruments.value;
          break;
        }

        case EnumEntityDeliveryItem.inventary:
          await inventaryStore.fetchInventaryPagination({
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = getInventary.value;
          break;

        default:
          break;
      }

      state.items = res;
    };

    // если есть декоратор, то оборачиваем основную функцию в него
    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page += 1;
    await fetchRecourceEntity();
  };

  /**
   * Очищает данные
   * @returns
   */
  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
    };

    // если есть декоратор, то оборачиваем основную функцию в него
    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  /**
   * Обрабатывает скрола таблицы
   * @param event
   */
  const callPagination = (event: Event): void => {
    let [itemsCount, itemsLength] = [0, 0];

    switch (toValue(filters.type)) {
      case EnumEntityDeliveryItem.material:
        itemsCount = getMaterialCount.value;
        itemsLength = getAllMaterials.value.length;
        break;

      case EnumEntityDeliveryItem.instrument:
        itemsCount = allInstrumentCount.value;
        itemsLength = allInstruments.value.length;
        break;

      case EnumEntityDeliveryItem.equipment:
        itemsCount = allEquipmentCount.value;
        itemsLength = allEquipment.value.length;
        break;

      case EnumEntityDeliveryItem.inventary:
        itemsCount = getInventaryCount.value;
        itemsLength = getInventary.value.length;
        break;

      default:
        break;
    }

    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount,
      itemsLength,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  return {
    state,
    fetchRecourceEntity,
    paginationFetch,
    clearPagination,
    callPagination,
    switchMaterialTypes,
    switchInstrumentTypes,
    handleSwitchMaterial,
    handleSwitchInstrument,
    unmountSearch
  };
};

export default useRecourcesEntityTable;
