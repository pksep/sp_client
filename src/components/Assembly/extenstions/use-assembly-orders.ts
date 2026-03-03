import {
  ITableAssemblyShipmentOrderItem,
  ITableAssemblyStorageOrderItem
} from '@/components/Assembly/interfaces/interfaces';
import shipmentForIzd from '@/extensions/use-shipments-for-Izd';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useStockOrderStore } from '@/stores/stock-order';
import { getLocalDate } from '@/utils/date/date-to-locale';
import {
  ActionEntityTypes,
  IzdType,
  ModelAssemble,
  ModelShipments,
  ModelStockOrderItem
} from '@pksep/zod-shared';
import { onUnmounted, reactive } from 'vue';

const useAssemblyOrders = () => {
  const cbedStore = useCbedStore();
  const productStore = useProductStore();
  const stockOrderStore = useStockOrderStore();

  const state = reactive<{
    shipmentOrders: ITableAssemblyShipmentOrderItem[];
    storageOrders: ITableAssemblyStorageOrderItem[];
    assemble: ModelAssemble;
    shipmentsList: ModelShipments[];
    allKolvoSclad: number;
    allKolvoLeftToDo: number;
  }>({
    shipmentOrders: [],
    storageOrders: [],
    assemble: null,
    shipmentsList: [],
    allKolvoLeftToDo: 0,
    allKolvoSclad: 0
  });

  const { ReturnCountIzdType, sortedShipmentsAndWorkings, counAllKolvoIzd } =
    shipmentForIzd(state);

  /**
   * Возвращает отформатированный заказ
   * @param data
   * @returns
   */
  const getShipmentOrder = (
    data: ModelShipments
  ): ITableAssemblyShipmentOrderItem | null => {
    return {
      id: data.id,
      companyName: data?.company?.name || '',
      dateShipments: getLocalDate(data.date_shipments, '-'),
      dateUrgency: getLocalDate(data.date_by_urgency, '-'),
      numberOrder: data.number_order,
      quantity: data.kol
    };
  };

  /**
   * Возвращает отформатированный заказ склада
   * @param data
   * @returns
   */
  const getStorageOrder = (
    order: ModelStockOrderItem
  ): ITableAssemblyStorageOrderItem => {
    return {
      id: order.stock_order.id,
      numberOrder: order.stock_order.number_order,
      remainingQuantity: order.count_shipments
    };
  };

  const setShipmentsOrders = async (): Promise<void> => {
    if (!state.assemble) return;

    let shipments: ModelShipments[] = [];
    if (state.assemble.type_izd === IzdType.cbed) {
      const entity = await cbedStore.fetchIncludesCbed({
        includes: ['shipments'],
        id: state.assemble.cbed.id
      });

      if (entity) shipments = entity.shipments;
    }

    if (state.assemble.type_izd === IzdType.product) {
      const entity = await productStore.fetchIncludesProduct({
        includes: ['shipments'],
        id: state.assemble.cbed.id
      });

      if (entity) shipments = entity.shipments;
    }

    if (shipments) {
      for (const shipment of shipments) {
        if (state.assemble.type_izd === ActionEntityTypes.cbed) {
          shipment.kol = ReturnCountIzdType(
            shipment,
            state.assemble.cbed,
            ActionEntityTypes.cbed
          );
        }

        state.shipmentsList.push(shipment);
      }
    }

    state.shipmentOrders = state.shipmentsList.map(getShipmentOrder);
  };

  const setStorageOrders = async (): Promise<void> => {
    if (!state.assemble) return;

    const wokring = await stockOrderStore.fetchStockOrderByObject({
      entityId: state.assemble.cbed.id,
      typeObject: state.assemble.type_izd
    });

    sortedShipmentsAndWorkings(state.assemble.cbed, wokring);

    state.storageOrders = wokring.map(getStorageOrder);
  };

  const setOrders = async (assemble: ModelAssemble): Promise<void> => {
    state.assemble = assemble;

    const promises = [setShipmentsOrders(), setStorageOrders()];
    await Promise.all(promises);

    counAllKolvoIzd(state.assemble.cbed);
  };

  const resetOrders = (): void => {
    state.assemble = null;
    state.shipmentsList = [];
    state.shipmentOrders = [];
    state.storageOrders = [];
    state.allKolvoLeftToDo = 0;
    state.allKolvoSclad = 0;
  };

  onUnmounted(() => {
    resetOrders();
  });

  return {
    state,
    getShipmentOrder,
    getStorageOrder,
    setOrders,
    resetOrders
  };
};

export default useAssemblyOrders;
