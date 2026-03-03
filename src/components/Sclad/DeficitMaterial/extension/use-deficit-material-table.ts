import useMaterials from '@/api/materials';
import useShipments from '@/api/shipments';
import { ITagOption } from '@/components/interface';
import {
  TRecourceEntity,
  TRecourceSubype,
  TRecourceType
} from '@/components/Recources/interface/interface';
import {
  IDeficitMaterialItem,
  IDeficitMaterialUnitItem
} from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import useFilters from '@/extensions/filters/use-filter';
import { ISwtichItem } from '@/extensions/interface/interface';
import { useEdizmStore } from '@/stores/edizm';
import { useShipmentStore } from '@/stores/shipments';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { $tt } from '@/utils/translate';
import {
  enumDeficit,
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument,
  IResponseRowsPagination,
  IUnitsMeasurement,
  lessPlusNum,
  ModelEdizm,
  ModelMaterial,
  ModelShipments,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';

const useDeficitMaterialTable = (
  options?: IExtenstionOptions & {
    filters?: {
      searchValue?: string;
      selectedStatusWorking?: statusWorkingsDeficit;
      selectedEnumDeficit?: enumDeficit;
      selectedEntityType?: EnumEntityDeliveryItem;
      selectedEntitySubType?:
        | InstansMaterial
        | InstansTypeInstrument
        | undefined;
      selectedTypeOrder?: OrderTypeEnum;
      selectedOrderIds?: number[];
      entityTypeId?: number;
      entitySubtypeId?: number;
    };
  }
) => {
  const { fetchDeficitMaterial } = useMaterials();
  const storeMeasurements = useEdizmStore();
  const { setQueries } = useFilters();
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();

  const { allEdizm } = storeToRefs(storeMeasurements);

  const instrumentSwitch: ISwtichItem<InstansTypeInstrument>[] = [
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
  ];

  const materialsSwitch: ISwtichItem<InstansMaterial>[] = [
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
  ];

  const optionsSwitches: ISwtichItem<EnumEntityDeliveryItem>[] = [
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

  const state = reactive<{
    originItems: TRecourceEntity[];
    items: IDeficitMaterialItem[];
    itemsTotalCount: number;
    page: number;
    searchValue: string;
    statusWorkings: ITagOption<statusWorkingsDeficit>[];
    selectedStatusWorking: statusWorkingsDeficit;
    enumDeficit: ITagOption<enumDeficit>[];
    selectedEnumDeficit: enumDeficit;
    isCanFetch: boolean;
    shipmentsIds: number[];
    stockIds: number[];
    selectedEntityType: EnumEntityDeliveryItem;
    selectedEntitySubType: InstansMaterial | InstansTypeInstrument | undefined;
    selectedTypeOrder: OrderTypeEnum;
    entityTypeId: number | undefined;
    entitySubtypeId: number | undefined;
  }>({
    originItems: [],
    items: [],
    itemsTotalCount: 0,
    page: 0,
    isCanFetch: true,
    searchValue: options?.filters?.searchValue || '',
    shipmentsIds:
      options?.filters?.selectedTypeOrder === OrderTypeEnum.buyer
        ? options?.filters?.selectedOrderIds || []
        : [],
    stockIds:
      options?.filters?.selectedTypeOrder === OrderTypeEnum.sclad
        ? options?.filters?.selectedOrderIds || []
        : [],
    selectedStatusWorking:
      options?.filters?.selectedStatusWorking || statusWorkingsDeficit.all,
    selectedEnumDeficit:
      options?.filters?.selectedEnumDeficit || enumDeficit.all,
    selectedEntityType:
      options?.filters?.selectedEntityType || EnumEntityDeliveryItem.material,
    selectedEntitySubType:
      options?.filters?.selectedEntitySubType || InstansMaterial.all,
    selectedTypeOrder: OrderTypeEnum.buyer,
    entitySubtypeId: options?.filters?.entitySubtypeId || undefined,
    entityTypeId: options?.filters?.entityTypeId || undefined,
    statusWorkings: [
      {
        label: 'Заказано',
        value: statusWorkingsDeficit.order,
        type: 'green'
      },
      {
        label: 'Не заказано',
        value: statusWorkingsDeficit.notOrder,
        type: 'red'
      }
    ],
    enumDeficit: [
      {
        label: 'Общие',
        value: enumDeficit.common,
        type: 'blue'
      },
      {
        label: 'Заказы покупателя',
        value: enumDeficit.customerOrders,
        type: 'green'
      }
    ]
  });

  // Используется для первой инициализации ids в фильтре по заказам, при сохраненных id в query
  const staticOrderIds = options?.filters?.selectedOrderIds || [];

  const typeEntityLabel = computed(() => {
    return optionsSwitches.find(item => item.value === state.selectedEntityType)
      ?.label;
  });

  const subtypeEntityLabel = computed(() => {
    switch (state.selectedEntityType) {
      case EnumEntityDeliveryItem.material: {
        const label = materialsSwitch.find(
          item => item.value === state.selectedEntitySubType
        )?.label;

        return label;
      }

      case EnumEntityDeliveryItem.instrument:
        return instrumentSwitch.find(
          item => item.value === state.selectedEntitySubType
        )?.label;

      default:
        return '';
    }
  });

  watch(
    [
      () => state.searchValue,
      () => state.selectedStatusWorking,
      () => state.selectedEnumDeficit,
      () => state.shipmentsIds,
      () => state.stockIds,
      () => state.entityTypeId,
      () => state.entitySubtypeId
    ],
    async () => {
      setPath();

      resetAndFetch();
    }
  );

  watch(
    [() => state.selectedEntityType, () => state.selectedEntitySubType],
    () => {
      setPath();

      if (state.entitySubtypeId || state.entityTypeId) {
        state.entitySubtypeId = undefined;
        state.entityTypeId = undefined;
        resetAndFetch();
      }
    }
  );

  watch(
    () => state.selectedTypeOrder,
    () => {
      // Если не были выбраны фильтро до, то ставим флаг на то, чтобы не грузить новый набор дефицитов
      if (!state.shipmentsIds.length && !state.stockIds.length) {
        state.isCanFetch = false;
        nextTick(() => {
          state.isCanFetch = true;
        });
      }

      state.shipmentsIds = [];
      state.stockIds = [];
    }
  );

  const resetAndFetch = async (): Promise<void> => {
    if (!state.isCanFetch) return;

    clearPagination();
    await fetchMaterials();
  };

  const fetchMaterials = async (): Promise<
    IResponseRowsPagination<ModelMaterial>
  > => {
    let materialIds = [];
    let shipmentIds = null;

    if (state.selectedTypeOrder === OrderTypeEnum.buyer) {
      const shipmentsList = shipmentStore.getShipments;

      // Если данные не подгружены, но фильтры переданы, то подгружаем значения для фильтров отдельно
      // Для ситуаций с сохраненными фильтрами
      if (!shipmentsList.length && state.shipmentsIds.length) {
        const promises = [];

        state.shipmentsIds.forEach(id => {
          promises.push(
            (async () => {
              const shipments = await fetchAllShipmentsById(id);

              if (shipments) {
                shipmentsList.push(shipments);
              }
            })()
          );
        });

        await Promise.all(promises);
      }

      materialIds = shipmentsList
        .filter(
          shipment =>
            state.shipmentsIds.includes(shipment.id) && shipment.materials
        )
        .flatMap(shipment => shipment.materials)
        .map(material => material.id);

      shipmentIds = state.shipmentsIds;

      if (state.shipmentsIds.length && !materialIds.length) {
        clearPagination();
        return null;
      }
    }

    const fetch = async (): Promise<IResponseRowsPagination<ModelMaterial>> => {
      const typeMaterialIds = state.entityTypeId ? [state.entityTypeId] : [];
      const subTypeMaterialIds = state.entitySubtypeId
        ? [state.entitySubtypeId]
        : [];

      const result = await fetchDeficitMaterial({
        statusWorking: state.selectedStatusWorking,
        statusDeficit: state.selectedEnumDeficit,
        shipmentIds,
        materialIds,
        typeMaterialIds,
        subTypeMaterialIds,
        searchString: state.searchValue,
        page: state.page
      });

      state.originItems = state.originItems.concat(
        JSON.parse(JSON.stringify(result.rows))
      );

      await loadMeasurements();

      state.items = state.items.concat(
        result.rows.map(getTableMaterialDeficitItem)
      );
      state.itemsTotalCount = result.count;

      return result;
    };

    let res: IResponseRowsPagination<ModelMaterial>;

    if (options?.decorators?.fetch) {
      res = await options.decorators.fetch(fetch)();
    } else {
      res = await fetch();
    }

    return res;
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchMaterials();
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getTableMaterialDeficitItem = (
    material: ModelMaterial & { myQuantity?: number; shipment?: ModelShipments }
  ): IDeficitMaterialItem => {
    const units: IDeficitMaterialUnitItem[] = [];
    const unit = getBaseUnit(material);

    if (unit.unitTypeId !== 1) {
      const psc = material.units_measurement.find(
        unit => unit.unitTypeId === 1
      );

      if (psc) {
        units.push(getUnitItem(material, psc));
      }
    }
    units.push(getUnitItem(material, unit));

    return {
      id: material.id,
      name: material.name,
      attention: material.attention,
      dateShipment: getLocalDate(material?.shipment?.date_shipments, '-'),
      dateUrgency: getLocalDate(material?.shipment?.date_by_urgency, '-'),
      description: material.description,
      primaryUnitId: unit.unitTypeId,
      unitItems: units,
      originUnits: material.units_measurement
    };
  };

  const getBaseUnit = (material: ModelMaterial): IUnitsMeasurement | null => {
    const baseUnit = material.units_measurement.find(unit => unit.isBase);

    return baseUnit || null;
  };

  const getUnitItem = (
    material: ModelMaterial & {
      myQuantity?: number;
      shipment?: ModelShipments;
    },
    unit: IUnitsMeasurement
  ): IDeficitMaterialUnitItem => {
    const deficit = material.deficit * unit.convertRate;
    const quantity = material.quantity * unit.convertRate;
    const deliveryOrdered = material.delivery_ordered * unit.convertRate;
    const deficitBySclad = material.deficit_by_sclad * unit.convertRate;
    const minRemaining = material.min_remaining * unit.convertRate;
    const myQuantity = material.myQuantity * unit.convertRate;
    const realRemaining = deliveryOrdered + quantity - deficitBySclad;

    const measurement: ModelEdizm = unit
      ? allEdizm.value.find(ed => ed.id === unit.unitTypeId)
      : null;
    const measurementLabel = measurement
      ? $tt('unitDefignation', measurement.short_name)
      : 'шт';

    let statusType: 'green' | 'red' = 'red';
    let status = 'Не заказано';

    if (
      material.delivery_ordered +
        material.quantity -
        material.deficit_by_sclad >=
      material.min_remaining
    ) {
      statusType = 'green';
      status = 'Заказано';
    }

    return {
      deficit: deficit,
      deficitWithProduction: lessPlusNum(deliveryOrdered + deficit),
      demand: deficitBySclad,
      measurementId: unit.unitTypeId,
      measurement: measurementLabel,
      minRemaining,
      myQuantity,
      ordered: deliveryOrdered,
      realReamining: realRemaining,
      recommendedRemaining: minRemaining * 3,
      remaining: quantity,
      status,
      statusType,
      takingAccountEntity: 0
    };
  };

  const unmountSearch = (value: string): void => {
    state.searchValue = value;
  };

  const unmountChangeEntityType = (value: EnumEntityDeliveryItem): void => {
    state.selectedEntityType = value;

    if (
      value !== EnumEntityDeliveryItem.material &&
      value !== EnumEntityDeliveryItem.instrument
    ) {
      state.selectedEntitySubType = undefined;
    }
  };

  const unmountChangeEntitySubType = (
    value: InstansMaterial | InstansTypeInstrument
  ): void => {
    state.selectedEntitySubType = value;
  };

  const unmountChangeStatusWorking = (value: statusWorkingsDeficit[]): void => {
    state.selectedStatusWorking = value[0];
  };

  const unmountChangeEnumDeficit = (value: enumDeficit[]): void => {
    state.selectedEnumDeficit = value[0];
  };

  /* Получение id выбранных заказов в фильтре заказа
   */
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.selectedTypeOrder) {
      case OrderTypeEnum.buyer:
        state.shipmentsIds = ids;
        break;

      case OrderTypeEnum.sclad:
        state.stockIds = ids;
        break;
    }
  };

  /* Смена типа в фильтре заказов
   */
  const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
    state.selectedTypeOrder = type;
  };

  /**
   * Обрабатывает выбор типа сущности
   * @param type
   */
  const unmountSelectEntityType = (type: TRecourceType | null): void => {
    state.entityTypeId = type?.id;
  };

  /**
   * Обрабатывает выбор подтипа сущности
   * @param subtype
   */
  const unmountSelectEntitySubtype = (
    subtype: TRecourceSubype | null
  ): void => {
    state.entitySubtypeId = subtype?.id;
  };

  /**
   * Подгружает все единицы измерения
   */
  const loadMeasurements = async () => {
    if (allEdizm.value.length === 0) {
      await storeMeasurements.getAllEdizm();
    }
  };

  const setPath = (): void => {
    const ordersIds =
      state.selectedTypeOrder === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    nextTick(() => {
      setQueries({
        q: state.searchValue,
        sTypeEntity: state.selectedEntityType,
        sSubtypeEntity: state.selectedEntitySubType.toString(),
        statusWorking: state.selectedStatusWorking,
        statusDeficit: state.selectedEnumDeficit,
        ordersIds: ordersIds.map(String),
        orderType: state.selectedTypeOrder,
        entityTypeId: state.entityTypeId
          ? state.entityTypeId.toString()
          : undefined,
        entitySubtypeId: state.entitySubtypeId
          ? state.entitySubtypeId.toString()
          : undefined
      });
    });
  };

  onMounted(async () => {
    await loadMeasurements();
  });

  return {
    fetchMaterials,
    paginationFetch,
    clearPagination,
    unmountSearch,
    callPagination,
    state,
    staticOrderIds,
    getTableMaterialDeficitItem,
    unmountChangeEntityType,
    unmountChangeEntitySubType,
    unmountChangeStatusWorking,
    unmountChangeEnumDeficit,
    unmountSelectOrderFilter,
    unmountChangeTypeOrderFilter,
    unmountSelectEntityType,
    unmountSelectEntitySubtype,
    subtypeEntityLabel,
    typeEntityLabel
  };
};

export default useDeficitMaterialTable;
