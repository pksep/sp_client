<template>
  <BasePage class="task-by-user" data-testid="TaskByUser">
    <template #title> Производственные задания для пользователя </template>

    <template #default>
      <div
        id="task-by-user-content"
        class="task-by-user__content"
        data-testid="TaskByUser-Content"
      >
        <div
          class="task-by-user__label"
          data-testid="TaskByUser-Content-LabelEmployee"
        >
          <div
            class="task-by-user__label-title"
            data-testid="TaskByUser-Content-LabelEmployee-Title"
          >
            Сотрудник:
          </div>

          <div
            class="task-by-user__employee"
            data-testid="TaskByUser-Content-LabelEmployee-Login"
          >
            {{ state.data.user?.login }}
          </div>
        </div>

        <div
          class="task-by-user__filter"
          data-testid="TaskByUser-Content-LabelDateTime"
        >
          <div
            class="task-by-user__label-title"
            data-testid="TaskByUser-Content-LabelDateTime-Title"
          >
            Дата:
          </div>

          <YCalendar
            class="task-by-user__date"
            data-testid="TaskByUser-Content-LabelDateTime-DatePicter"
            is-small
            :set-date="date"
            @change="handleChangeDate"
          />

          <div
            class="task-by-user__label-title"
            data-testid="TaskByUser-Content-LabelDateTime-Time"
          >
            Время:
          </div>

          <YTimePicker
            data-testid="TaskByUser-Content-LabelDateTime-TimePicter"
            hide-clear-button
            :model-value="date"
            @update:model-value="handleChangeTime"
          />

          <YCalendar is-range :range @change="handleChangeRange" />
        </div>

        <Loader v-if="state.loader" data-testid="TaskByUser-Loader" />

        <div class="task-by-user__list" data-testid="TaskByUser-Content-List">
          <ExecutiveContent
            ref="executiveContent"
            :data-testid="`TaskByUser-Content-List-ExecutiveContent`"
            :positions="state.positions"
            :total-info="state.totalInfo"
            @unmount-change-executer="unmountChangeResponsible"
            @unmount-changed-idx="unmountChangeIndex"
          />
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import {
  IExecutiveBodyTotalProps,
  IExecutiveContentItem,
  IExecutiveMark,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  IzdType,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  ProductionOperationType,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import useCalendar from '@/extensions/use-calendar';
import Loader from '@/UI/Loader.vue';
import { isClientError } from '@pksep/reqi';
import { getTimeMinutes } from '@/utils/date/default-date';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { ProductTypeEnum } from '@/utils/enums';
import { IRangeForDatePicker } from '@/utils/interface';
import useProductionTask from '@/api/production-task';
import useFilters from '@/extensions/filters/use-filter';

const route = useRoute();
const router = useRouter();
const {
  fetchGetTaskByUser,
  fetchGetStartTimeByUserID,
  fetchSetOrderIndex,
  fetchSetStartTimeByUserId,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();
const { date, handleChange } = useCalendar({
  defaultDate: await fetchGetStartTimeByUserID(+route.params.userId).then(
    res => new Date(res?.time || Date.now())
  )
});

const { setQueries } = useFilters();

const props = defineProps<{
  startDate?: string | null;
  endDate?: string | null;
  taskId: string | null;
  userId: string | null;
}>();

const defaultRange: IRangeForDatePicker = {
  start: props.startDate
    ? new Date(props.startDate)
    : props.startDate === null
      ? null
      : new Date(),
  end: props.endDate
    ? new Date(props.endDate)
    : props.endDate === null
      ? null
      : new Date()
};

const { range, handleChange: handleChangeRange } = useCalendar({
  defaultRange
});

const userId = Number(props.userId);
const taskId = Number(props.taskId);

const state = reactive<{
  positions: IExecutiveContentItem[];
  loader: boolean;
  data: any;
  totalInfo: IExecutiveBodyTotalProps;
}>({
  loader: true,
  data: {
    positions: [],
    user: { login: '' }
  },
  positions: [],
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  }
});

const executiveContent = useTemplateRef('executiveContent');

const unmountChangeIndex = async (id: number, idx: number): Promise<void> => {
  try {
    state.loader = true;
    await fetchSetOrderIndex(idx, id);
    await getData();

    state.positions =
      state.data.positions?.map(item => getProductionTaskProps(item)) || [];

    setTotalTime();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }

    // Если произошла ошибка изменения индекса, то устанавливаем уже переданные данные в компонент
    // чтобы вернуть позиции ошибки
    if (executiveContent) {
      executiveContent.value.init();
    }
  } finally {
    state.loader = false;
  }
};

const unmountChangeResponsible = async (
  operationPosId: number,
  userId: number
): Promise<void> => {
  try {
    state.loader = true;

    const task = state.positions.find(
      item => item.operationPositionId === operationPosId
    );

    if (!task) return;

    await fetchSetResponsibleToProductionTaskItem({
      productionPosId: operationPosId,
      userId
    });

    state.positions = state.positions.filter(
      item => item.operationPositionId !== operationPosId
    );

    init();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.loader = false;
  }
};

const getType = (item: any): [IzdType, ProductTypeEnum] => {
  switch (item.entityType) {
    case IzdType.detal:
      return [IzdType.detal, ProductTypeEnum.detal];

    case IzdType.cbed:
      return [IzdType.cbed, ProductTypeEnum.cbed];

    case IzdType.product:
      return [IzdType.product, ProductTypeEnum.product];

    default:
      return [IzdType.detal, ProductTypeEnum.detal];
  }
};

const returnFirstDate = (entity: any): string => {
  const { shipment } = entity;

  return getLocalDate(shipment?.date_shipments, '-');
};

const leftToDo = (item: any): number => {
  const marks = item?.mainOperation?.marks;
  if (!marks) return item.myQuantity;

  const createByMarks = marks.reduce((curr, mark) => curr + mark.kol, 0);

  return moreMinusNum(item.myQuantity - createByMarks);
};

const getOperation = (
  dataOperation: ModelOperation & { countCreated: number; fullName: string },
  myQuantity: number
): IShortOperationItem => {
  return {
    idx: dataOperation?.idx || 0,
    id: dataOperation.id,
    typeOperationId: dataOperation.name,
    name: dataOperation.fullName,
    complited: dataOperation.countCreated,
    total: myQuantity
  };
};

const getTimeToProduction = (item: any): string => {
  const operation = item.mainOperation;

  if (!operation) return getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.myQuantity);

  return getTimeFromMinute(timeInMinute);
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build),
    timeExecution: getTimeMinutes(mark.execution_time)
  };
};

const getProductionTaskProps = (position: any): IExecutiveContentItem => {
  const [type, typeLabel] = getType(position);

  const operationTypeAssign = {
    [StockOrderType.ass]: ProductionOperationType.assembly,
    [StockOrderType.metall]: ProductionOperationType.metalworking
  };

  return {
    id: position.productionItemId,
    numberTask: `№ ${position.productionTaskId} от ${getLocalDate(position.productionTaskCreatedAt, '-')}`,
    dateExecution: getLocalDate(position.productionTaskDueData, '-'),
    fabricationTime: position.metalloworkingTime + position.assembleTime,
    productionTaskId: position.productionTaskId,
    idxByCurrentUser: position.idxByCurrentUser,
    createTimeMax: position.createTimeMax,
    productionOperationpositionId: position.productionOperationPositionId,
    productionTaskDescription: position.productionTaskDescription,
    operationPositionId: position.operationPositionId,
    type,
    typeLabel,
    entityId: position.entity.id,
    description: position.entity?.description,
    shipmentId: position.shipment_id,
    designation: position.entity?.designation,
    name: position.entity?.name,
    attention: position.entity?.attention || false,
    discontinued: position.entity?.discontinued || false,
    image: position.entity?.avaPath,
    dateShipment: returnFirstDate(position),
    countByProductionTask: position.myQuantity,
    operation: position.operationQuantity || 0,
    remaining: leftToDo(position),
    currentOperation: position.mainOperation
      ? getOperation(position.mainOperation, position.myQuantity)
      : null,
    prevOperation: position.prevOperation
      ? getOperation(position.prevOperation, position.myQuantity)
      : null,
    nextOperation: position.nextOperation
      ? getOperation(position.nextOperation, position.myQuantity)
      : null,
    marks: position.mainOperation?.marks?.map(getMark) || [],
    timeToPrepare: getTimeToProduction(position),
    operationPosId: position.operationPosId,
    productionOperationType: operationTypeAssign[position.operationPosType],
    responsibleUser: position.responsibleUser,
    startTime: position.startTime
      ? getLocalDateAndTime(position.startTime, true)
      : '-',
    calculatedTime: position.planReadyTime,
    requiredTime: position.calculatedCreateTime
  };
};

const handleChangeTime = (newDate: Date): void => {
  date.value = new Date(newDate);
};

const handleChangeDate = (newDate: Date): void => {
  const hours = date.value.getHours();
  const minuts = date.value.getMinutes();

  const formatedDate = new Date(
    newDate.getFullYear(),
    newDate.getMonth(),
    newDate.getDate(),
    hours,
    minuts
  );
  handleChange(formatedDate);
};

const setTime = async (): Promise<void> => {
  const userId = Number(route.params.userId);

  await fetchSetStartTimeByUserId({
    userId,
    time: date.value.toString()
  });
};

const getData = async (): Promise<void> => {
  if (!userId) return;

  state.data = await fetchGetTaskByUser({
    userId,
    taskId,
    range: range.value
  });
};

const init = async () => {
  state.loader = true;
  if (!userId) return;

  await getData();

  state.positions =
    state.data.positions?.map(item => getProductionTaskProps(item)) || [];

  setTotalTime();

  state.loader = false;
};

const setTotalTime = (): void => {
  state.totalInfo = {
    deficitTime: state?.data?.totalData?.totalChildDeficit || 0,
    remaining: state?.data?.totalData?.totalRemaining || 0,
    remainingForPt: state?.data?.totalData?.totalProductionTaskOrdered || 0,
    timeToPrepare: state?.data?.totalData?.totalProductionTime || 0
  };
};

/**
 * Устанавливаем данные для фильтров, чтобы при обновление страницы они сохранились
 */
const setPath = (): void => {
  setQueries({
    startDate: range.value?.start ? range.value?.start.toString() : null,

    endDate: range.value?.end ? range.value?.end.toString() : null
  });
};

watch([() => range.value.start, () => range.value.end], () => {
  init();
  setPath();
});

watch(
  () => date.value,
  async (newVal, oldVal) => {
    if (oldVal && newVal.toString() !== oldVal.toString()) {
      await setTime();
    }

    init();
  },
  { immediate: true }
);

onMounted(() => {
  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }
});
</script>

<style scoped>
.task-by-user__content,
.task-by-user__list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.task-by-user__label {
  display: flex;
  font-size: 18px;
  gap: 10px;
  align-items: center;
}

.task-by-user__filter {
  display: flex;
  font-size: 18px;
  max-height: 44px;
  gap: 10px;
  align-items: center;
}

.task-by-user__employee {
  color: var(--primary-color);
  font-weight: 700;
}

.task-by-user__button {
  align-self: flex-start;
}

:deep(.date-picker-yui-kit__header-btn_table-view) {
  padding: 9px 10px !important;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.task-by-user__date:deep(.date-picker-close-yui-kit) {
  display: none !important;
}
</style>
