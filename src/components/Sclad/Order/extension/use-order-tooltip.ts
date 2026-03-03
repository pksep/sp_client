import {
  IOrderTooltip,
  TOrderTypeTooltip
} from '@/components/Sclad/Order/interface';
import { useEdizmStore } from '@/stores/edizm';
import { ItemTypeEnum, ProductTypeEnum } from '@/utils/enums';
import { $tt } from '@/utils/translate';
import {
  EnumEntityDeliveryItem,
  ModelDeliveries,
  ModelStockOrder,
  ModelStockOrderItem,
  ModelWaybill,
  UnitsEnum
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted } from 'vue';

const useOrderTooltip = () => {
  const edizmStore = useEdizmStore();
  const { allTypeEdizm } = storeToRefs(edizmStore);

  /**
   * Получаем список элементов для таблицы из подсказки
   * @param items
   * @returns
   */
  const getTooltipByStockOrderItems = (
    items: ModelStockOrderItem[]
  ): IOrderTooltip[] => {
    return items.map(item => {
      const name =
        item?.cbed?.name || item?.detal?.name || item?.product?.name || '';
      const designation =
        item?.cbed?.designation ||
        item?.detal?.designation ||
        item?.product?.designation ||
        '';

      // Устанавливаем наименования типа для сборки
      let typeLabel = ProductTypeEnum.detal;
      if (item?.cbed) typeLabel = ProductTypeEnum.cbed;
      if (item?.product) typeLabel = ProductTypeEnum.product;

      return {
        name,
        designation,
        typeLabel,
        note: item.description,
        quantity: item.count_shipments,
        sum: 0
      };
    });
  };

  /**
   * Возвращает тип заказа для подсказки
   * @param order
   * @returns
   */
  const getTooltipTypeByStockOrder = (
    order: ModelStockOrder
  ): TOrderTypeTooltip => {
    return order.type;
  };

  /**
   * Получаем список для всплывающей подсказки по заказам от поставщиков
   * @param delivery
   * @returns
   */
  const getTooltipItemsByDelivery = (
    delivery: ModelDeliveries
  ): IOrderTooltip[] => {
    const results: IOrderTooltip[] = [];
    const items = delivery.delivery_position_list;

    if (!items) return;

    const edizm = allTypeEdizm.value.find(
      type => type.name === 'Quantitative units'
    );

    for (const item of items) {
      let entity;
      let typeLabel = ItemTypeEnum.material;

      switch (item.type) {
        case EnumEntityDeliveryItem.material:
          entity = delivery.materials.find(
            material => item.entityId === material.id
          );
          break;

        case EnumEntityDeliveryItem.equipment:
          entity = delivery.equipments.find(
            equipment => item.entityId === equipment.id
          );

          typeLabel = ItemTypeEnum.equipment;
          break;

        case EnumEntityDeliveryItem.instrument:
          entity = delivery.tools.find(
            instrument => item.entityId === instrument.id
          );

          typeLabel = ItemTypeEnum.instrument;
          break;

        case EnumEntityDeliveryItem.inventary:
          entity = delivery.inventary.find(
            invetary => item.entityId === invetary.id
          );
          typeLabel = ItemTypeEnum.inventary;
          break;
      }

      if (!entity) continue;

      // Устанавливаем единицы измерения
      let edShortName = UnitsEnum.pc.toString();

      if (edizm) {
        const unit = edizm.edizm.find(edizm => edizm.id === item.ezId);
        edShortName = $tt('unitDefignation', unit.short_name);
      }

      const name = entity.name;

      results.push({
        name,
        designation: '-',
        note: item.description,
        edShortName,
        typeLabel,
        quantity: item.quantity,
        sum: item.sum
      });
    }

    return results;
  };

  /**
   * Получаем список всплывающих подсказок по накладной
   * @param waybill
   * @returns
   */
  const getTooltipByWaybill = (waybill: ModelWaybill): IOrderTooltip[] => {
    const result: IOrderTooltip[] = waybill.waybill_product.map(product => {
      let unitsType = '';

      const edizm = allTypeEdizm.value.find(
        type => type.name === 'Quantitative units'
      );

      if (edizm) {
        const unit = edizm.edizm.find(edizm => edizm.id === product.ez_id);
        unitsType = $tt('unitDefignation', unit.short_name);
      }

      const designation =
        product?.cbed?.designation ||
        product?.product?.designation ||
        product?.detal?.designation ||
        '-';
      const name =
        product?.cbed?.name ||
        product?.product?.name ||
        product?.material?.name ||
        product?.detal?.name ||
        product?.equipment?.name ||
        product?.instrument?.name ||
        product?.inventary?.name ||
        product?.tools?.name ||
        '-';

      let typeLabel: ProductTypeEnum | ItemTypeEnum = ProductTypeEnum.detal;

      if (product?.cbed) typeLabel = ProductTypeEnum.cbed;
      if (product?.product) typeLabel = ProductTypeEnum.product;
      if (product?.detal) typeLabel = ProductTypeEnum.detal;
      if (product.material) typeLabel = ItemTypeEnum.material;
      if (product.equipment) typeLabel = ItemTypeEnum.equipment;
      if (product.instrument) typeLabel = ItemTypeEnum.instrument;
      if (product.inventary) typeLabel = ItemTypeEnum.inventary;

      return {
        designation,
        name,
        note: product.description,
        quantity: product.quantity,
        sum: product.sum,
        typeLabel,
        edShortName: unitsType
      };
    });

    return result;
  };

  const getTooltipTotalSumByWaybill = (waybill: ModelWaybill): number => {
    const product = waybill.waybill_product;
    let count = 0;
    for (const prod of product) {
      count = count + Number(prod.sum);
    }
    return count;
  };

  const getTooltipTotalSumByDelivery = (delivery: ModelDeliveries): number => {
    const product = delivery.delivery_position_list;
    let count = 0;
    for (const prod of product) {
      count = count + Number(prod.sum);
    }
    return count;
  };

  onMounted(async () => {
    if (allTypeEdizm.value.length === 0) {
      await edizmStore.getAllTypeEdizm();
    }
  });

  return {
    getTooltipByStockOrderItems,
    getTooltipTypeByStockOrder,
    getTooltipItemsByDelivery,
    getTooltipByWaybill,
    getTooltipTotalSumByWaybill,
    getTooltipTotalSumByDelivery
  };
};

export default useOrderTooltip;
