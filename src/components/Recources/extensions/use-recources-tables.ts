import useRecourcesEntityTable from '@/components/Recources/extensions/use-recources-entity-table';
import useRecourcesSubtypeTable from '@/components/Recources/extensions/use-recources-subtype-table';
import useRecourcesTypeTable from '@/components/Recources/extensions/use-recources-type-table';
import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import useSwitch from '@/extensions/use-switch';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument
} from '@pksep/zod-shared';
import { reactive } from 'vue';

/**
 * Composible фунция для подгрузки таблиц ресурсов
 * @param options
 * @param isLoadEntity флаг нужно ли подгружать данные сущностей
 * @returns
 */
const useRecourcesTables = (
  options?: IExtenstionOptions & {
    switches?: EnumEntityDeliveryItem[];
    filters?: {
      selectedTypeId?: number;
    };
  },
  isLoadEntity: boolean = true
) => {
  let optionsSwitches: ISwtichItem<EnumEntityDeliveryItem>[] = [
    {
      label: 'Материалы',
      value: EnumEntityDeliveryItem.material
    },
    {
      label: 'Инструмент',
      value: EnumEntityDeliveryItem.instrument
    },
    {
      label: 'Оборудование',
      value: EnumEntityDeliveryItem.equipment
    },
    {
      label: 'Техника и инвентарь',
      value: EnumEntityDeliveryItem.inventary
    }
  ];

  if (options?.switches) {
    optionsSwitches = options?.switches.map(switchItem => {
      const switchOrigin = optionsSwitches.find(
        item => item.value === switchItem
      );

      return switchOrigin;
    });
  }

  const { types: switchTypesEntity, handleSwitch: handleSwitchEntity } =
    useSwitch(optionsSwitches);

  const state = reactive<{
    type: EnumEntityDeliveryItem;
    materialType: InstansMaterial;
    instumentType: InstansTypeInstrument;
  }>({
    type: EnumEntityDeliveryItem.material,
    materialType: InstansMaterial.all,
    instumentType: InstansTypeInstrument.all
  });

  const {
    state: stateType,
    switchMaterialTypes,
    switchInstrumentTypes,
    handleSwitchMaterial,
    handleSwitchInstrument,
    fetchRecourceType,
    callPagination: callPaginationType,
    unmountSearch: unmountSearchType
  } = useRecourcesTypeTable(
    {
      type: () => state.type,
      instance: () => {
        if (state.type === EnumEntityDeliveryItem.material) {
          return state.materialType;
        } else {
          return state.instumentType;
        }
      }
    },
    options
  );

  const {
    state: stateSubtype,
    fetchRecourceSubtype,
    callPagination: callPaginationSubtype,
    unmountSearch: unmountSearchSubtype
  } = useRecourcesSubtypeTable(
    {
      type: () => state.type,
      instance: () => {
        if (state.type === EnumEntityDeliveryItem.material) {
          return state.materialType;
        } else {
          return state.instumentType;
        }
      },
      selectedTypeId: options?.filters?.selectedTypeId
    },
    options
  );

  const {
    state: stateEntity,
    callPagination: callPaginationEntity,
    unmountSearch: unmountSearchEntity,
    fetchRecourceEntity
  } = useRecourcesEntityTable(
    {
      type: () => state.type,
      instance: () => {
        if (state.type === EnumEntityDeliveryItem.material) {
          return state.materialType;
        } else {
          return state.instumentType;
        }
      }
    },
    options,
    isLoadEntity
  );

  const fetchTypeItems = async (): Promise<void> => {
    await fetchRecourceType();
  };

  const fetchSubtypeItems = async (): Promise<void> => {
    await fetchRecourceSubtype();
  };

  /**
   * Обрабатывает изменения типа сущности в switch
   * @param item
   */
  const unmountSwitchEntity = (
    item: ISwitchEmitItem<EnumEntityDeliveryItem>
  ): EnumEntityDeliveryItem => {
    const newType = handleSwitchEntity(item);

    // сбрасываем подтипы, если переходим на другой тип сущности
    if (state.type !== newType) {
      state.instumentType = InstansTypeInstrument.all;
      state.materialType = InstansMaterial.all;
    }

    state.type = newType;
    return newType;
  };

  /**
   * Обрабатывает изменения типа материала в switch
   * @param item
   */
  const unmountSwitchMaterial = (
    item: ISwitchEmitItem<InstansMaterial>
  ): InstansMaterial => {
    const newInstance = handleSwitchMaterial(item);
    state.materialType = newInstance;

    return newInstance;
  };

  /**
   * Обрабатывает изменения типа инструмента в switch
   * @param item
   */
  const unmountSwitchInstrument = (
    item: ISwitchEmitItem<InstansTypeInstrument>
  ): InstansTypeInstrument => {
    const newInstance = handleSwitchInstrument(item);
    state.instumentType = handleSwitchInstrument(item);

    return newInstance;
  };

  return {
    state,
    stateType,
    stateSubtype,
    stateEntity,
    switchInstrumentTypes,
    switchMaterialTypes,
    switchTypesEntity,
    unmountSwitchEntity,
    unmountSwitchMaterial,
    unmountSwitchInstrument,
    unmountSearchType,
    unmountSearchSubtype,
    unmountSearchEntity,
    fetchTypeItems,
    fetchSubtypeItems,
    fetchRecourceEntity,
    callPaginationSubtype,
    callPaginationType,
    callPaginationEntity
  };
};

export default useRecourcesTables;
