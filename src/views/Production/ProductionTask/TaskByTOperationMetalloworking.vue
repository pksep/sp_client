<template>
  <BasePage class="task-by-operation">
    <template #title> Производственные задания по операции </template>

    <template #default>
      <div id="task-by-operation-content" class="task-by-operation__content">
        <div class="task-by-operation__label">
          <div class="task-by-operation__label-title">Операция:</div>
          <div class="task-by-operation__equipment">
            {{ state.data.operation?.name }}
          </div>
        </div>

        <div class="task-by-operation__label">
          <YCalendar is-range :range @change="handleChange" />

          <YBaseFilter
            v-model="stateEquipments.equipmentIds"
            class="task-by-operation__equipment-filter"
            default-option="Не выбрано"
            title="Оборудование:"
            is-posible-to-clear
            is-search
            :options="stateEquipments.options"
            @unmount-pagination="paginateEquipment"
          />
        </div>

        <div class="task-by-operation__list">
          <ExecutiveTableNew
            ref="table"
            class="task-by-operation__table"
            :items="state.positions"
            :product-type="productionOperationType"
            :total-info="state.totalInfo"
            :type="ExecutiveTypeEnum.equipment"
            @unmount-change-executer="unmountChangeExecuter"
            @unmount-change-idx="unmountChangePosition"
            @unmount-reset-executer="unmountResetExecuter"
          />
        </div>

        <YButton
          id="task-by-operation-print"
          class="task-by-operation__button"
          size="small"
          @click="handlePrint"
        >
          <template #left-icon>
            <YIcon
              class="task-by-operation__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>

      <Loader v-if="state.loader" data-testid="TaskByEquipment-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IExecutiveBodyTotalProps,
  IExecutiveMark,
  IExecutiveTableItemNew,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  IzdType,
  ModelMarks,
  ModelOperation,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import ExecutiveTableNew from '@/components/ProductionTask/ExecutiveTableNew.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import { ProductTypeEnum } from '@/utils/enums';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import useCalendar from '@/extensions/use-calendar';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import Loader from '@/UI/Loader.vue';
import { IRangeForDatePicker } from '@/utils/interface';
import useFilters from '@/extensions/filters/use-filter';

const router = useRouter();
const {
  fetchProductionTaskByTOperation,
  fetchSetEquipmentToProductionTaskItem,
  fetchChangeDetalIdxByOperationPosId
} = useProductionTask();

const props = defineProps<{
  productionOperationType?: StockOrderType;
  tOperationId?: string;
  productionTaskIds?: string | string[];
  equipmentIdsFilter?: string | string;
  startDate?: string | null;
  endDate?: string | null;
}>();
const { setQueries } = useFilters();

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
const { range, handleChange } = useCalendar({
  defaultRange
});

const {
  loadEquipmentForFilter,
  paginate: paginateEquipment,
  state: stateEquipments
} = useEquipemntesFilter(
  props.tOperationId ? Number(props.tOperationId) : null,
  {
    equipmentIds: props.equipmentIdsFilter
      ? Array.isArray(props.equipmentIdsFilter)
        ? props.equipmentIdsFilter
        : [props.equipmentIdsFilter]
      : []
  }
);

const state = reactive<{
  loader: boolean;
  data: any;
  positions: IExecutiveTableItemNew[];
  currentEndTime: Date | null;
  totalInfo: IExecutiveBodyTotalProps;
}>({
  loader: false,
  data: {
    positions: [],
    equipment: { name: '' }
  },
  positions: [],
  currentEndTime: null,
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  }
});

const tableRef = useTemplateRef('table');

/**
 * Обрабатывает изменение позиции задачи
 *
 * Отправляет запрос на изменение очереди позиции задачи, сбрасывает очердь если запрос возвращает ошибку
 * @param id
 * @param idx
 */
const unmountChangePosition = async (
  id: number,
  idx: number
): Promise<void> => {
  try {
    // Отправляем запрос на изменения позиции
    await fetchChangeDetalIdxByOperationPosId(id, idx);

    updatePositions(id, idx);
  } catch (error) {
    // Сообщение если ошибка клиентская
    if (isClientError(error)) {
      showMessage('', error.message, 'e');

      // Сбрасываем позиции в таблице
      if (tableRef.value) {
        tableRef.value.refreshPositions();
      }

      return;
    }

    throw error;
  }
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param idTask
 */
const unmountChangeExecuter = (
  operationPosId: number,
  executerId: number,
  executerLabel: string
): void => {
  const task = state.positions.find(
    item => item.operationPosId === operationPosId
  );

  if (!task) return;

  task.executerEntity = {
    id: executerId,
    label: executerLabel
  };

  changeEquipmentInPosition(task.operationPosId, executerId);
};

/**
 * Сбрасывает исполнителя задачи (оборудование)
 * @param idTask
 */
const unmountResetExecuter = async (operationPosId: number): Promise<void> => {
  // Находим позицию
  const task = state.positions.find(
    item => item.operationPosId === operationPosId
  );

  if (!task) return;

  // Сбрасываем позицию
  task.executerEntity = null;
  // Отправляем запрос на свервер на сброс
  changeEquipmentInPosition(task.operationPosId, null);
};

/**
 * Изменяет оборудование в позиции задачи
 * @param operationPosId
 * @param equipmentId
 */
const changeEquipmentInPosition = async (
  operationPosId: number,
  equipmentId: number | null
): Promise<void> => {
  try {
    state.loader = true;
    await fetchSetEquipmentToProductionTaskItem(operationPosId, equipmentId);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    state.loader = false;
  }
};

/**
 * Изменяет очердь позиции в основном массиве данных
 * @param operationPosId
 * @param newIdx
 */
const updatePositions = (operationPosId: number, newIdx: number) => {
  const oldIndex = state.positions.findIndex(
    p => p.operationPosId === operationPosId
  );
  if (oldIndex === -1) return;

  const [moved] = state.positions.splice(oldIndex, 1);
  state.positions.splice(newIdx, 0, moved);

  setStartTime();
};

const getTaskByEquipmentItem = (item: any): IExecutiveTableItemNew => {
  const [type, typeLabel] = getType(item.entityType);

  const timeToPrepareDeficit = item.metalloworkingTime + item.assembleTime;

  return {
    typeLabel,
    designation: item.entity.designation,
    entityId: item.entity.id,
    remaining: item.remainingByProductionTask,
    startTime: item.startTime ? getLocalDateAndTime(item.startTime, true) : '-',

    type,
    calculatedCreateTime: item.calculatedCreateTime,
    calculateNeedsTime: item.calculateNeedsTime
      ? getLocalDateAndTime(item.calculateNeedsTime, true)
      : '-',
    planReadyTime: item.planReadyTime,
    createTimeMax: item.createTimeMax,
    attention: item.entity.attention,
    description: item.entity.description,
    discontinued: item.entity.discontinued,
    id: item.productionTaskId,
    idx: item.operationPosId,
    operationPosId: item.operationPosId,
    calculatedTimeToPrepare: item.createTimeMax
      ? getTimeFromMinute(item.createTimeMax)
      : '-',
    dateExecution: item.productionTaskDueData
      ? getLocalDate(item.productionTaskDueData)
      : '-',
    executerType: ExecutiveTypeEnum.equipment,
    nameEntity: item.entity.name,
    operations: item.operationsLength || 0,
    quantityByPt: item.myQuantity,
    timeToPrepareDeficit: getTimeFromMinute(timeToPrepareDeficit),
    assembleId: item.assembleId,
    executerEntity: item.mainEquipment
      ? {
          id: item.mainEquipment.id,
          label: item.mainEquipment.name
        }
      : null,

    imageName: item.entity?.ava_path,
    imageUrl: item.entity?.ava_path,
    metalloworkinId: item.metalloworkingId,
    positionDescription: item.productionTaskDescription,

    currentOperation: item.currentOperation
      ? getOperation(item.currentOperation, item.myQuantity)
      : null,
    prevOperation: item.prevOperation
      ? getOperation(item.prevOperation, item.myQuantity)
      : null,
    nextOperation: item.nextOperation
      ? getOperation(item.nextOperation, item.myQuantity)
      : null,
    marks:
      item.currentOperation?.marks?.filter(item => !item.ban).map(getMark) ||
      [],
    timeToPrepare: getTimeToProduction(item)
  };
};

/**
 * Заглушка установки стартового времени, пока на бэке не напишут
 */
const setStartTime = (): void => {
  state.positions.forEach(item => {
    item.startTime = '-';
  });
};

const getType = (type: IzdType): [IzdType, ProductTypeEnum] => {
  let productType: ProductTypeEnum = ProductTypeEnum.cbed;
  switch (type) {
    case IzdType.detal:
      productType = ProductTypeEnum.detal;
      break;

    case IzdType.cbed:
      productType = ProductTypeEnum.cbed;
      break;

    case IzdType.product:
      productType = ProductTypeEnum.product;
      break;
  }

  return [type, productType];
};

const getOperation = (
  dataOperation: ModelOperation & { createCount: number },
  myQuantity: number
): IShortOperationItem => {
  return {
    id: dataOperation.id,
    typeOperationId: dataOperation.tOperationId,
    name: dataOperation.full_name,
    complited: dataOperation.createCount,
    total: myQuantity
  };
};

const getTimeToProduction = (item: any): string => {
  const operation = item.currentOperation;
  if (!operation) getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.remainingByProductionTask);

  return getTimeFromMinute(timeInMinute);
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build, '-'),
    timeExecution: getTimeFromMinute(mark.execution_time)
  };
};

const handlePrint = (): void => {
  printJS({
    printable: 'task-by-operation-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-operation-print',
      'executive-table__th_mark',
      'executive-table__td_mark'
    ],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.5;
        }

        .link {
          color: black !important;
          text-decoration:none !important;
        }
      }
    `
  });
};

const loadOperation = async (): Promise<void> => {
  state.loader = true;
  const tOperationId = Number(props.tOperationId);
  const productionOperationType = props.productionOperationType;
  const porudciontTaskId = +props.productionTaskIds;
  state.data = await fetchProductionTaskByTOperation({
    operationTypeId: tOperationId,
    taskId: porudciontTaskId,
    productionOperationType,
    equipmentIds: stateEquipments.equipmentIds.map(Number),
    range: range.value
  });

  state.positions =
    state.data.positions?.map(item => getTaskByEquipmentItem(item)) || [];

  setTotalTime();
  state.loader = false;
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
  loadOperation();
  setPath();
});

watch(
  () => stateEquipments.equipmentIds,
  () => loadOperation(),
  {
    deep: true
  }
);

const init = async (): Promise<void> => {
  const tOperationId = Number(props.tOperationId);
  if (!tOperationId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  await Promise.all([loadEquipmentForFilter(), loadOperation()]);
};

const setTotalTime = (): void => {
  state.totalInfo = {
    deficitTime: state?.data?.totalData?.calculatedProductionTime || 0,
    remaining: state?.data?.totalData?.totalRemaining || 0,
    remainingForPt: state?.data?.totalData?.totalProductionTaskOrdered || 0,
    timeToPrepare: state?.data?.totalData?.totalProductionTime || 0
  };
};

onMounted(async () => {
  init();
});
</script>

<style scoped>
.task-by-operation__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.task-by-operation__list {
  background-color: var(--white);
  padding: 15px;
  border-radius: 10px;
  height: calc(100vh - 310px);
}

.task-by-operation__label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
}

.task-by-operation__table {
  max-height: calc(100vh - 345px);
}

.task-by-operation__equipment {
  color: var(--primary-color);
  font-weight: 700;
}

.task-by-operation__button {
  align-self: flex-end;
}

:deep(.date-picker-yui-kit__header-btn_table-view) {
  padding: 9px 10px !important;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.task-by-operation__equipment-filter {
  --filter-padding: 11px 10px;
}
</style>
