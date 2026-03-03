import { IProductionTaskPosition } from '@/components/Production/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import {
  IProductionOperationPos,
  ModelAssemble,
  ModelCbed,
  ModelDetal,
  ModelMetaloworking,
  ModelProduct,
  ModelProductionTaskAssembly,
  ModelProductionTaskMetalloworking,
  moreMinusNum,
  StockOrderType,
  WorkingItemType
} from '@pksep/zod-shared';

const useTableProductionTaskModal = () => {
  const getTableItem = (
    item: (ModelAssemble | ModelMetaloworking) & {
      product?: ModelProduct;
      detal?: ModelDetal;
      cbed?: ModelCbed;
      myQuantity: number;
      idx: number;
      operationExecutionTime: number;
      ProductionTaskAssembly?: ModelProductionTaskAssembly;
      ProductionTaskMetalloworking?: ModelProductionTaskMetalloworking;
    },
    stockOrderType: StockOrderType,
    productionOperationPos?: IProductionOperationPos & {
      maxAvailable?: number;
      countByProductionTask?: number;
    }
  ): IProductionTaskPosition => {
    const entity = item.product || item.detal || item.cbed;
    let entityType: WorkingItemType;

    if (item.product) entityType = WorkingItemType.product;
    if (item.detal) entityType = WorkingItemType.detal;
    if (item.cbed) entityType = WorkingItemType.cbed;

    const readness = Math.round(
      (item.kolvo_create / item.kolvo_shipments) * 100
    );

    let stockOrderId: number = null;
    if (stockOrderType === StockOrderType.ass) {
      stockOrderId = item.ProductionTaskAssembly.assembly_id;
    } else if (stockOrderType === StockOrderType.metall) {
      stockOrderId = item.ProductionTaskMetalloworking.metalloworking_id;
    }

    return {
      id: item.id,
      idx: item.idx,
      entityId: entity.id,
      entityType,
      stockOrderType: stockOrderType,
      stockOrderId,
      image: entity?.ava_path || '',
      name: entity.name,
      designation: entity.designation,
      description: entity.description,
      deficit: entity.deficit,
      numberOrder: item?.shipment?.number_order || '-',
      dateUrgency: getLocalDate(item?.shipment?.date_by_urgency, '-'),
      dateShipment: getLocalDate(item?.shipment?.date_shipments, '-'),
      myQuantity: item.myQuantity,
      operations: entity?.techProcesses?.operations?.length || 0,
      ordered: moreMinusNum(item.kolvo_shipments - item.kolvo_create),
      readness,
      timeToProduction: getTimeFromMinute(item.operationExecutionTime),
      timeToProductionMyQuantity: getTimeFromMinute(
        item.operationExecutionTime * item.myQuantity
      ),
      accessPlaned: productionOperationPos?.maxAvailable || 0,
      planedByProductionTask:
        productionOperationPos?.countByProductionTask || 0,
      attention: entity?.attention || false,
      discontinued: entity?.discontinued || false
    };
  };

  return {
    getTableItem
  };
};

export default useTableProductionTaskModal;
