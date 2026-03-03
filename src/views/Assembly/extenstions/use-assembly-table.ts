import {
  ActionEntityTypes,
  calculateEndDate,
  compareShipmentWorkingDate,
  ModelAssemble,
  moreMinusNum
} from '@pksep/zod-shared';
import {
  AssemblyTableTypeEnum,
  IAssemblyTemplateProps,
  type AssembleTableBodyItem,
  type TableHeaderItems
} from '../interfaces/interfaces';
import { getTimeMinutes } from '@/utils/date/default-date';
import { calculateTotalProductionTime } from '@/utils/date/operation-time';
import { getLocalDate } from '@/utils/date/date-to-locale';

type ModifiedAssemble = ModelAssemble & {
  cbed: { orderedByPz: number };
  timeComplite: number;
  precentCreated?: number;
  quantityToComplect?: number;
};

const transmittedMinusAccepted = ({
  submitted,
  kolvo_create
}: Pick<ModelAssemble, 'submitted' | 'kolvo_create'>) => {
  return moreMinusNum(submitted - kolvo_create);
};

export const useAssembleTable = ({
  type
}: Pick<IAssemblyTemplateProps, 'type'>): {
  assemblyTableHeaderItems: TableHeaderItems;
  assemblyTableBodyItem: (item: ModifiedAssemble) => AssembleTableBodyItem;
} => {
  let assemblyTableHeaderItems: {
    label: string;
    labelTooltip?: string;
  }[] = [];

  const assemblyTableHeaderDefaultItems = [
    { label: 'number' },
    { label: 'image' },
    { label: 'type' },
    { label: 'designation' },
    { label: 'name' }
  ];

  const assemblyScladTablePartialItems = [
    { label: 'ordered' },
    { label: 'startTime' },
    { label: 'dateByUrgency' },
    { label: 'datePlanOrdered' }
  ];

  const assemblyTablePartialItems = [
    { label: 'ordered' },
    { label: 'startTime' },
    { label: 'calculateNeedsTime' },
    { label: 'calculatedCreateTime' },
    { label: 'dateByUrgency' },
    { label: 'datePlanOrdered' }
  ];

  const assemblyTableEndItems = [
    { label: 'operations' },
    { label: 'completionPercent' }
  ];

  switch (type) {
    case AssemblyTableTypeEnum.assembly:
      assemblyTableHeaderItems = [
        ...assemblyTableHeaderDefaultItems,
        ...assemblyTablePartialItems,
        ...assemblyTableEndItems,
        { label: 'readinessToComplectation' },

        {
          label: 'completionToBuild',
          labelTooltip: 'completionToBuildTooltip'
        },
        { label: 'timeComplete' }
      ];
      break;
    case AssemblyTableTypeEnum.assemblySclad:
      assemblyTableHeaderItems = [
        ...assemblyTableHeaderDefaultItems,
        {
          label: 'orderedByPz'
        },
        ...assemblyScladTablePartialItems,
        {
          label: 'orderDemand',
          labelTooltip: 'orderDemandTooltip'
        },
        {
          label: 'deficit'
        },
        { label: 'countOfSclad' },
        ...assemblyTableEndItems
      ];
      break;
    default:
      break;
  }

  const assemblyTableBodyItem = (item: ModifiedAssemble) => {
    const ordered = moreMinusNum(item?.kolvo_shipments - item?.kolvo_create);

    const totalTime = calculateTotalProductionTime(
      item?.cbed?.techProcesses?.operations,
      ordered
    );

    const defaultObject = {
      id: item?.id,
      cbedId: item?.cbed?.id,
      discontinued: item?.cbed?.discontinued,
      attention: item?.cbed?.attention,
      image: item?.cbed?.ava_path || '',
      type: item?.type_izd,
      designation: item?.cbed?.designation || '-',
      description: item?.cbed?.description,
      name: item?.cbed?.name,
      ordered: item?.cbed?.production_ordered,
      startTime: item.startTime,
      prevStartTime: item.calculatedCreateTime,
      estimateDate: new Date(),
      dateByUrgency: getLocalDate(item?.shipment?.date_by_urgency, '-'),
      datePlanOrdered: compareShipmentWorkingDate(item),
      operations: item?.cbed?.techProcesses?.operations?.length || 0,
      completionPercent: Number(item?.precentCreated) || 0,
      quantityToComplect: Number(item?.quantityToComplect) || 0
    };
    if (type === AssemblyTableTypeEnum.assembly) {
      return {
        ...defaultObject,
        collected: item?.collected,
        completionToBuild: `${item.collected}/${transmittedMinusAccepted(item)}`,
        timeComplete: getTimeMinutes(totalTime),
        totalTime: item?.calculateNeedsTime
      };
    } else if (type === AssemblyTableTypeEnum.assemblySclad) {
      const getNeeds =
        item.type_izd === ActionEntityTypes.cbed
          ? item.cbed?.deficit_by_sclad
          : item.cbed?.shipments_kolvo;

      return {
        ...defaultObject,
        orderedByPz: item?.cbed?.orderedByPz || 0,
        orderDemand: getNeeds,
        deficit: item?.cbed?.deficit,
        countOfSclad: item?.cbed?.quantity,
        totalTime: calculateEndDate(new Date(), totalTime)
      };
    }
  };

  return { assemblyTableBodyItem, assemblyTableHeaderItems };
};
