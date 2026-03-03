import { IDeliveryItem } from '@/components/Delivery/interface';
import { IOption } from '@/components/interface';
import { TRecourceEntity } from '@/components/Recources/interface/interface';
import { useEdizmStore } from '@/stores/edizm';
import { $tt } from '@/utils/translate';
import { EnumEntityDeliveryItem, UnitsEnum } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive } from 'vue';

const useDeliverChoosedTable = () => {
  const edizmStore = useEdizmStore();

  const { allTypeEdizm } = storeToRefs(edizmStore);

  const duplicateUnique = computed(() =>
    state.items.map(item => getUnique(item))
  );

  const state = reactive<{
    items: IDeliveryItem[];
  }>({
    items: []
  });

  const getDeliveryItem = (
    item: TRecourceEntity & { myQuantity?: number }
  ): IDeliveryItem => {
    let type: EnumEntityDeliveryItem = EnumEntityDeliveryItem.material;

    const edizm = allTypeEdizm.value.find(
      type => type.name === 'Quantitative units'
    ).edizm;

    let availableUnits: IOption<number>[] = [
      {
        key: 1,
        value: $tt('unitDefignation', 'pcs')
      }
    ];

    let ezType: string = UnitsEnum.pc;
    let unitId = 1;

    if ('pInstrumentId' in item) type = EnumEntityDeliveryItem.instrument;
    if ('equipmentPTypeId' in item) type = EnumEntityDeliveryItem.equipment;
    if ('parent_pt_id' in item) type = EnumEntityDeliveryItem.inventary;
    if ('units_measurement' in item) {
      availableUnits = item.units_measurement.map(unit => {
        const unitEd = edizm.find(edizm => edizm.id === unit.unitTypeId);

        return {
          key: unitEd.id,
          value: $tt('unitDefignation', unitEd.short_name)
        };
      });

      item.units_measurement.forEach(unit => {
        if (unit.isBase) unitId = unit.unitTypeId;
      });

      ezType =
        availableUnits.find(unit => unit.key === unitId)?.value || UnitsEnum.pc;
    }

    return {
      entityId: item.id,
      name: item.name,
      ezType,
      unitId,
      quantity: item.myQuantity || 0,
      sum: 0,
      type,
      description: '',
      availableUnits
    };
  };

  /**
   * Получаем
   * @param items
   * @returns
   */
  const getDeliveryItems = (items: TRecourceEntity[]): IDeliveryItem[] =>
    items.map(item => getDeliveryItem(item));

  /**
   * Проверяет на уникальность элемент
   * @param item
   * @returns
   */
  const isUnique = (item: IDeliveryItem): boolean =>
    !duplicateUnique.value.includes(getUnique(item));

  /**
   * Получает уникальный индетификатор
   * @param item
   * @returns
   */
  const getUnique = (item: IDeliveryItem): string => item.entityId + item.type;

  /**
   * Добавляет позицию в массив позиций
   * @param item
   */
  const addDeliveryItem = (item: TRecourceEntity): void => {
    const formated = getDeliveryItem(item);

    if (isUnique(formated)) state.items.push(formated);
  };

  const deleteDeliveryItem = (
    unique: [number, EnumEntityDeliveryItem]
  ): void => {
    state.items = state.items.filter(
      item => !(item.entityId === unique[0] && item.type === unique[1])
    );
  };

  /**
   * Заменяет исходный объект
   * используется для изменения элемента, который был скопирован
   * @param item
   */
  const replacementDeliveryItem = (item: IDeliveryItem): void => {
    item.sum = Number(item.sum);
    const oldItem = state.items.find(
      oldItem =>
        oldItem.entityId === item.entityId && oldItem.type === item.type
    );

    if (oldItem) Object.assign(oldItem, item);
  };

  onMounted(async () => {
    if (allTypeEdizm.value.length === 0) {
      await edizmStore.getAllTypeEdizm();
    }
  });

  return {
    state,
    getDeliveryItem,
    getDeliveryItems,
    isUnique,
    getUnique,
    addDeliveryItem,
    deleteDeliveryItem,
    replacementDeliveryItem
  };
};

export default useDeliverChoosedTable;
