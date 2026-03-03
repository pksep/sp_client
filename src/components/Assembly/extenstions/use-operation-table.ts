import { useNormTime } from '@/extensions/use-time-operations';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { TableHeaderConfig } from '@/utils/types/types';
import {
  AssembleStatus,
  compareShipmentWorkingDate,
  leftToDoByMarks,
  ModelUser,
  moreMinusNum
} from '@pksep/zod-shared';

const returnStatus = (
  ass
): {
  status: AssembleStatus;
  statusBadgesType: 'orange' | 'blue';
} => {
  const countShipments = ass.kolvo_shipments - ass.kolvo_create;
  const countCreate = ass.current.createCount;

  if (countCreate && countShipments - countCreate >= 0)
    return {
      status: AssembleStatus.processing,
      statusBadgesType: 'blue'
    };

  if (countCreate === 0) {
    return {
      status: AssembleStatus.calculating,
      statusBadgesType: 'orange'
    };
  }
};

const getUserById = (
  userId: number,
  users: Pick<ModelUser, 'login' | 'id'>[]
): string => {
  for (const user of users) {
    if (user.id == userId) {
      return user.login;
    }
  }
  return '-';
};

export const useOperationTable = () => {
  const operationTableHead: TableHeaderConfig = {
    header: [
      {
        label: 'popover1'
      },
      {
        label: 'number'
      },
      {
        label: 'createMark'
      },
      {
        label: 'image'
      },
      {
        label: 'type'
      },
      {
        label: 'articl'
      },
      {
        label: 'name'
      },
      {
        label: 'count'
      },
      {
        label: 'dateByUrgency'
      },
      {
        label: 'datePlanOrdered'
      },
      {
        label: 'operation'
      },
      {
        label: 'status'
      },
      {
        label: 'maked'
      },
      {
        label: 'remainder'
      },
      {
        label: 'timeNorm',
        colspan: 3,
        rowspan: 1
      },
      {
        label: 'popover2'
      },
      {
        label: 'marks',
        colspan: 3,
        rowspan: 1
      }
    ],
    subHeader: [
      {
        parentLabel: 'timeNorm',
        label: 'preTime',
        tooltip: {
          label: 'preTimeTooltip',
          position: 'bottom-left'
        }
      },
      {
        parentLabel: 'timeNorm',
        label: 'auxTime',
        tooltip: {
          label: 'auxTimeTooltip',
          position: 'bottom-right'
        }
      },
      {
        parentLabel: 'timeNorm',
        label: 'mainTime',
        tooltip: {
          label: 'mainTimeTooltip',
          position: 'bottom-right'
        }
      },
      {
        parentLabel: 'marks',
        label: 'dateExecution'
      },
      {
        parentLabel: 'marks',
        label: 'countOfComplete'
      },
      {
        parentLabel: 'marks',
        label: 'executor'
      }
    ]
  };

  const assemblyTableOperationBodyItem = (
    item,
    users: Pick<ModelUser, 'login' | 'id'>[]
  ) => {
    const quantityCreated = moreMinusNum(
      item.kolvo_shipments - item.kolvo_create
    );
    return {
      id: item?.id,
      entityId: item?.entity?.id,
      type: item?.type_izd,
      ban: item.entity?.ban,
      image: item?.entity?.ava_path,
      name: item?.entity?.name,
      discontinued: item?.entity?.discontinued,
      attention: item?.entity?.attention,
      articl: item?.entity?.designation,
      count: item?.entity?.production_ordered,
      dateByUrgency: getLocalDate(item?.shipment?.date_by_urgency, '-'),
      datePlanOrdered: compareShipmentWorkingDate(item),
      operations: item?.tech_process?.operations?.length || 0,
      ...returnStatus(item),
      maked: item?.current?.createCount,
      remainder: leftToDoByMarks(item?.current, item),
      preTime: useNormTime({
        minutsTime: item?.current?.preTime,
        ordered: 1
      }),
      auxTime: useNormTime({
        minutsTime: item?.current?.helperTime,
        ordered: quantityCreated
      }),
      mainTime: useNormTime({
        minutsTime: item?.current?.mainTime,
        ordered: quantityCreated
      }),
      marks: item?.current?.marks?.map(mark => ({
        id: mark.id,
        kol: mark.kol,
        quantityShipped: mark.quantity_shipped,
        dateExecution: getLocalDate(mark.date_build, '-'),
        countOfComplete: mark?.kol - mark.quantity_shipped,
        brak: mark?.brak,
        executor: getUserById(mark?.user_id ?? mark?.user?.id, users),
        description: mark?.description
      })),
      description: item?.entity?.description,
      current: {
        id: item?.current?.id,
        inx: item?.current.idx,
        maxCreateByComplect: item?.maxCreateByComplect
      }
    };
  };

  return { operationTableHead, assemblyTableOperationBodyItem };
};
