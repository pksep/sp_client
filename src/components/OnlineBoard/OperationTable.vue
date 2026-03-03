<template>
  <YTable
    class="operation-table"
    data-testid="OperationTable-table"
    :column-count="
      (props.workingType === StockOrderType.ass ? 18 : 15) +
      getMaxLengthOperation
    "
    @unmount-scroll="handlePaginate"
  >
    <template #colspan>
      <!-- popover -->
      <col class="no-print" style="width: 28px" />

      <!-- № -->
      <col style="width: 60px" />

      <!-- Изображение -->
      <col style="width: 145px" />

      <!-- Обозначение -->
      <col style="width: 110px" />

      <!-- Наименование -->
      <col style="width: 185px" />

      <!-- тип -->
      <col
        v-if="props.workingType === StockOrderType.ass"
        style="width: 50px"
      />

      <!-- Начало рбаот -->
      <col
        v-if="props.workingType === StockOrderType.ass"
        style="width: 100px"
      />

      <!-- Требуемое время готовности -->
      <col style="width: 100px" />

      <!-- Расчётная дата изготовления -->
      <col style="width: 120px" />

      <!-- Дата по срочности -->
      <col style="width: 100px" />

      <!-- Дата плановой отгрузки -->
      <col style="width: 100px" />

      <!-- Заказано по ПЗ -->
      <col style="width: 90px" />

      <!-- Заказано -->
      <col style="width: 90px" />

      <!-- Готово к комплектации -->
      <col
        v-if="props.workingType === StockOrderType.ass"
        style="width: 135px"
      />

      <!-- Операции -->
      <col style="width: 90px" />

      <!-- Список операций -->
      <col v-for="i in getMaxLengthOperation" :key="i" style="width: 135px" />

      <!-- 1 шт -->
      <col style="width: 90px" />

      <!-- Все -->
      <col style="width: 90px" />

      <!-- Оставшиеся -->
      <col style="width: 105px" />
    </template>

    <template #head>
      <YHeadTableRow data-testid="OperationTable-theadRow">
        <YTableTh
          class="no-print"
          data-testid="OperationTable-Popover"
          rowspan="2"
          style="height: 30px"
        />

        <YTableTh
          data-testid="OperationTable-thNumber"
          rowspan="2"
          style="height: 30px"
          >№</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thImage"
          rowspan="2"
          style="height: 30px"
          >Изображение</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thDesignation"
          rowspan="2"
          style="height: 30px"
          >Обозначение</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thName"
          rowspan="2"
          style="height: 30px"
          >Наименование</YTableTh
        >

        <YTableTh
          v-if="props.workingType === StockOrderType.ass"
          data-testid="OperationTable-thType"
          rowspan="2"
          style="height: 30px"
        >
          Тип
        </YTableTh>

        <YTableTh
          v-if="props.workingType === StockOrderType.ass"
          data-testid="OperationTable-thStartTime"
          rowspan="2"
          style="height: 30px"
          >Начало работ</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thNeedTime"
          rowspan="2"
          style="height: 30px"
        >
          Требуемое время готовности
        </YTableTh>

        <YTableTh
          data-testid="OperationTable-thEstimateDate"
          rowspan="2"
          style="height: 30px"
          >Расчётная дата изготовления
        </YTableTh>

        <YTableTh
          data-testid="OperationTable-thUrgencyDate"
          rowspan="2"
          style="height: 30px"
          >Дата по срочности</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thPlanDate"
          rowspan="2"
          style="height: 30px"
          >Дата плановой отгрузки</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thOrdered"
          rowspan="2"
          style="height: 30px"
          >Заказано по ПЗ</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thOrdered"
          rowspan="2"
          style="height: 30px"
          >Заказано</YTableTh
        >

        <YTableTh
          v-if="props.workingType === StockOrderType.ass"
          data-testid="OperationTable-thRendessToComplectation"
          rowspan="2"
          style="height: 30px"
        >
          Готово к комплектации
        </YTableTh>

        <YTableTh
          data-testid="OperationTable-thOperations-count"
          rowspan="2"
          style="height: 30px"
          >Операции</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thOperations"
          rowspan="2"
          style="height: 30px"
          :colspan="getMaxLengthOperation"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="operation-table__th operation-table__th_time"
          colspan="3"
          data-testid="OperationTable-thExecutionTime"
          style="height: 30px"
        >
          Время выполнения, ч/мин
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="operation-table__head-row operation-table__head-row_time"
        data-testid="OperationTable-theadRow-2"
      >
        <YTableTh
          class="operation-table__th operation-table__cell_per-item"
          data-testid="OperationTable-thItemTime"
          style="
            color: var(--primary-color);
            height: 50px;
            border-left: 1px solid var(--border-color);
          "
        >
          1 шт
        </YTableTh>

        <YTableTh
          class="operation-table__th operation-table__cell_total"
          data-testid="OperationTable-thAllTime"
          style="
            color: var(--primary-color);
            height: 50px;
            padding-inline: 22px !important;
          "
        >
          Все
        </YTableTh>
        <YTableTh
          class="operation-table__th operation-table__cell_left"
          data-testid="OperationTable-thLeftTime"
          style="color: var(--primary-color); height: 50px"
        >
          Оставшиеся
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        data-testid="OperationTable-SearchInput"
        placeholder="Поиск по обозначению и наименованию"
        style="width: 590px"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>
    <template v-if="items?.length" #body>
      <YTableRow
        v-for="(item, inx) of items"
        :key="`${item.id}_${inx}`"
        class="td-row operation-table__row"
        data-testid="OperationTable-tbodyRow"
      >
        <!-- Действия -->
        <YTableTd
          class="center no-print"
          data-testid="OperationTable-Popover"
          @click="openPopover(item.id)"
          @click.stop
        >
          <div class="center_block">
            <YPopover
              tooltip="Заказы"
              :is-show="state.openPopover[item.id]"
              :options="[
                {
                  value: 'Заказы',
                  function: () => openShipments(item)
                }
              ]"
              @close="() => (state.openPopover[item.id] = false)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="center" data-testid="OperationTable-tdNumber">
          {{ inx + 1 }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd class="center" data-testid="OperationTable-tdImage">
          <TableImage
            class="operation-table__image"
            :ava-alt="item?.entity?.name"
            :ava-path="item.entity?.ava_path"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd data-testid="OperationTable-tdDesignation">
          {{ item.entity?.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="link"
          data-testid="OperationTable-tdName"
          @click="openModal(item)"
        >
          {{ item.entity?.name }}
          <AlertTriangle
            v-if="item?.entity?.attention"
            :text="item?.entity?.description"
          />
          <DiscontinuedIcon v-if="item.entity?.discontinued" />
        </YTableTd>

        <!-- Тип -->
        <YTableTd
          v-if="props.workingType === StockOrderType.ass"
          data-testid="OperationTable-tdType"
          style="padding: 0"
        >
          <div class="center_block">
            <YBadges
              type="contrast-blue"
              disabled
              readonly
              :text="item?.type_izd === ActionEntityTypes.cbed ? 'СБ' : 'ИЗД'"
            />
          </div>
        </YTableTd>

        <!-- Начало работ -->
        <YTableTd
          v-if="props.workingType === StockOrderType.ass"
          class="center"
          data-testid="OperationTable-tdStartTime"
        >
          {{ getLocalDateAndTime(item.startTime, true) }}
        </YTableTd>

        <!-- Требуемое время готовности -->
        <YTableTd class="center" data-testid="OperationTable-tdStartTime">
          {{
            item.calculatedCreateTime
              ? getLocalDateAndTime(item.calculatedCreateTime, true)
              : '-'
          }}
        </YTableTd>

        <!-- Расчётная дата изготовления -->
        <YTableTd
          class="center operation-table__td"
          data-testid="OperationTable-tdEstimateDate"
          :class="[
            getAlertDateClass(
              item.calculateNeedsTime,
              item.calculatedCreateTime
            )
          ]"
        >
          {{
            item.calculateNeedsTime
              ? getLocalDateAndTime(item.calculateNeedsTime, true)
              : '-'
          }}

          <YIcon
            v-if="item.isHasIncorrectDate"
            class="operation-table__icon operation-table__icon_time"
            height="16"
            name="time-attention"
            width="16"
          />
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="center" data-testid="OperationTable-tdUrgencyDate">
          {{ returnUrgencyDate(item) }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="center" data-testid="OperationTable-tdPlanDate">
          {{ returnFirstDate(item) }}
        </YTableTd>

        <!-- Заказано по ПЗ -->
        <YTableTd class="center" data-testid="OperationTable-tdOrdered">
          {{ item.actualCountByProduction?.quantity || 0 }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd class="center" data-testid="OperationTable-tdOrdered-2">
          {{ item.actualCount }}
        </YTableTd>

        <!-- Готово к комплектации -->
        <YTableTd
          v-if="props.workingType === StockOrderType.ass"
          class="center"
          data-testid="OperationTable-rendessToComplectation"
          :rowspan="1"
        >
          {{ item?.quantityToComplect || 0 }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          class="center"
          data-testid="OperationTable-tdOperations-count"
          :class="{ link: !!item.operations?.length }"
          @click="openOperationPath(item)"
        >
          {{ item.operations.length }}
        </YTableTd>

        <!-- Операции -->
        <TableTdOperationExtension
          v-for="(operation, operInx) of drawOperations(item)"
          :id="operation.id"
          :key="`oper_${operInx}`"
          :count="operation.actualCount"
          :date-execute="operation.calculateNeedsTime"
          :execution-time="operation.minutesToDo"
          :finished-count="operation.markCreated"
          :is-correct-date="operation.isCorrectDate"
          :is-has-material="item.isHasMaterial"
          :is-show-material-info="
            operInx === 0 && props.workingType === StockOrderType.metall
          "
          :main-time="operation.mainTime"
          :start-time="item.startTime"
          @unmount-click="
            operationId =>
              handleClickOnOperation(
                operationId,
                item?.actualCountByProduction?.id,
                item.id,
                props.workingType,
                item.actualCountByProduction?.quantity || 0
              )
          "
        >
          {{ operation.full_name }}
        </TableTdOperationExtension>

        <!-- 1 шт -->
        <YTableTd
          class="center operation-table__cell_per-item"
          data-testid="OperationTable-tdItemTime"
        >
          {{ getTimeFromMinute(getExecutionTime(item)) }}
        </YTableTd>

        <!-- Все по ПЗ -->
        <YTableTd
          class="center operation-table__cell_total"
          data-testid="OperationTable-tdAllTime"
        >
          {{ getTimeFromMinute(getExecutionTime(item, true)) }}
        </YTableTd>

        <!-- Осталось на ПЗ -->
        <YTableTd
          class="center operation-table__cell_left"
          data-testid="OperationTable-tdLeftTime"
        >
          {{ getTimeFromMinute(getLeftTime(item)) }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        id="result-row"
        class="td-row operation-table__row operation-table__row_result result-row"
        data-testid="OperationTable-tbodyRow"
      >
        <!-- Итого -->
        <YTableTd
          class="operation-table__td operation-table__td_result"
          :colspan="dynamicCountColumn"
        >
          Итого:
        </YTableTd>

        <YTableTd
          class="operation-table__td operation-table__cell operation-table__cell_per-item center"
        >
          {{ getTimeFromMinute(totalTimePerItem) }}
        </YTableTd>

        <YTableTd
          class="operation-table__td operation-table__cell operation-table__cell_total center"
        >
          {{ getTimeFromMinute(totalTime) }}
        </YTableTd>

        <YTableTd
          class="operation-table__td operation-table__cell operation-table__cell_left center"
        >
          {{ getTimeFromMinute(totalRemainingTime) }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>

  <ModalCbed
    :id="state.selectCbed?.id"
    :data-testid="`OperationTable-ModalCbed${state.selectCbed?.id}`"
    :open="state.openCbed"
    @unmount="state.openCbed = false"
  />
  <ModalProduct
    :id="state.selectProduct?.id"
    :data-testid="`OperationTable-ModalProduct${state.selectProduct?.id}`"
    :open="state.openProduct"
    @unmount="state.openProduct = false"
  />
  <ModalDetal
    :id="state.selectDetal?.id"
    :data-testid="`OperationTable-ModalDetal${state.selectDetal?.id}`"
    :open="state.openDetal"
    @unmount="state.openDetal = false"
  />

  <ModalShipmentsToIzed
    v-if="state.shipmentKey"
    :id="state.entityIdForShipment"
    :key="state.shipmentKey"
    :type="state.entityTypeForShipment"
  />

  <ModalOperationPath
    :assemble-id="state.assembleId"
    :data-testid="`OperationTable-PrintControls-ModalOperation`"
    :open="state.showAssembleOperationPathModal"
    @unmount-change-options="unmountChangeOperations"
    @unmount-close="closeOperationModal"
  />

  <ModalOperationPathMetaloworking
    :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking`"
    :metaloworking-id="state.metaloworkingId"
    :open="state.showOperationPathModal"
    @unmount-change-operations="unmountChangeOperations"
    @unmount-close="closeOperationModal"
    @unmount-mark-ban="unmountBanMark"
  />

  <ModalOperationByPt
    :entity-id="state.selectedEntityId"
    :entity-type="state.selecteEntityType"
    :open="state.isShowOperationByPtModal"
    :operation-id="state.selectedId"
    :production-task-id="state.selectProductionTaskId"
    @unmount-close="unmountCloseModal"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import {
  dateToFormat,
  StockOrderType,
  ActionEntityTypes,
  ModelAssemble,
  ModelMetaloworking,
  ModelOperation,
  ModelMarks
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import {
  IOperationTabelProps,
  IOperationTableEmit
} from '@/components/OnlineBoard/interfaces/interface';
import { handleScroll } from '@/utils/pagination';
import { useProductionTaskStore } from '@/stores/production-task';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getTimeFromMinute } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import getAlertDateClass from '@/utils/date/get-alert-date-class';

const props = defineProps<IOperationTabelProps>();

const emit = defineEmits<IOperationTableEmit>();

const productionTaskStore = useProductionTaskStore();

const dynamicCountColumn = computed<number>(() => {
  let count = 12;

  if (props.workingType === StockOrderType.ass) count += 3;

  let countOperation = 1;

  for (const item of props.items) {
    countOperation = Math.max(countOperation, item?.operations?.length || 0);
  }

  count += countOperation;

  return count;
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.operations?.length;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const state = reactive({
  page: props.page,
  searchString: props.searchString,
  selectCbed: null,
  cbedModalKey: null,
  selectProduct: null,
  productModalKey: null,
  selectDetal: null,
  detalModalKey: null,

  pathCDN: computed(() => PATH_TO_FILE_CDN),

  selectedId: null,
  selecteEntityType: null,
  selectedEntityId: null,
  selectProductionTaskId: null,
  isShowOperationByPtModal: false,

  tdSelect: null,
  openProduct: false,
  openDetal: false,
  openCbed: false,
  shipmentKey: null,
  entityTypeForShipment: null,
  openPopover: {},
  entityIdForShipment: null,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardCount),
  metaloworkingId: null,
  assembleId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  showAssembleOperationPathModal: false
});

const unmountBanMark = (mark: ModelMarks): void => {
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);

  if (state.assembleId) emit('unmount-ban-mark', mark, state.assembleId);
};

const unmountChangeOperations = (operations: ModelOperation[]): void => {
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);

  if (state.assembleId)
    emit('unmount-change-operations', operations, state.assembleId);
};

const unmountCloseModal = (): void => {
  state.isShowOperationByPtModal = false;
  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
};

const handleClickOnOperation = (
  operationId: number,
  productionTaskId: number,
  entityId: number,
  entityType: StockOrderType,
  shipmentByProductionTask?: number
): void => {
  if (!shipmentByProductionTask || shipmentByProductionTask === 0) {
    showMessage('', 'Деталь не заказана в ПЗ', 'w');
    return;
  }
  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;
  state.isShowOperationByPtModal = true;
};

const getExecutionTime = (
  item: ModelMetaloworking | ModelAssemble,
  isMultyOperationCount: boolean = false
) => {
  const operations = item.operations as ModelOperation[];

  return operations.reduce(
    (aggr, operation) =>
      aggr +
      operation.preTime +
      (operation.helperTime + operation.mainTime) *
        (isMultyOperationCount ? operation.actualCount : 1),
    0
  );
};

const getLeftTime = (item: ModelMetaloworking | ModelAssemble) => {
  const operations = item.operations as ModelOperation[];

  return operations.reduce((aggr, operation) => {
    const count = operation.actualCount - operation.markCreated;
    if (count) {
      return (
        aggr +
        operation.preTime +
        count * (operation.helperTime + operation.mainTime)
      );
    }

    return aggr;
  }, 0);
};

const drawOperations = ({ entity }) => {
  const differenseSize =
    getMaxLengthOperation.value - entity?.techProcesses?.operations.length;
  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return entity?.techProcesses?.operations.concat(generateEmptyOperation);
  }

  return entity?.techProcesses?.operations;
};

const returnFirstDate = productionEntity => {
  return productionEntity?.shipment
    ? dateToFormat(convertUTCToLocal(productionEntity?.shipment.date_shipments))
    : '-';
};

const returnUrgencyDate = productionEntity => {
  return productionEntity?.shipment &&
    productionEntity?.shipment.date_by_urgency
    ? dateToFormat(
        convertUTCToLocal(productionEntity?.shipment.date_by_urgency)
      )
    : '-';
};

const openModal = item => {
  if (props.workingType === StockOrderType.metall) {
    state.openDetal = true;
    state.selectDetal = item?.entity;
    state.detalModalKey = random(1, 999);
    return;
  }

  if (item?.type_izd === ActionEntityTypes.cbed) {
    state.openCbed = true;
    state.selectCbed = item?.entity;
    state.cbedModalKey = random(1, 999);
  }

  if (item?.type_izd === ActionEntityTypes.product) {
    state.openProduct = true;
    state.selectProduct = item?.entity;
    state.productModalKey = random(1, 999);
  }
};

const openShipments = item => {
  if (props.workingType === StockOrderType.metall) {
    state.entityTypeForShipment = ActionEntityTypes.detal;
  } else state.entityTypeForShipment = item?.type_izd;

  state.shipmentKey = random(1, 999);
  state.entityIdForShipment = item.entity.id;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const closeOperationModal = () => {
  state.metaloworkingId = null;
  state.assembleId = null;
  state.keyOperationPathModal = null;
  state.showOperationPathModal = false;
  state.showAssembleOperationPathModal = false;
};

const openOperationPath = entity => {
  if (!entity.operations || !entity.operations?.length)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
    state.showAssembleOperationPathModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }
};

const handleSearch = (val: string) => {
  emit('unmount-search', val);
};
const handlePaginate = () => {
  const paginationFetch = async () => {
    emit('unmount-pagination', ++state.page);
  };

  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAllCount,
    itemsLength: props.items.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};
</script>

<style scoped>
.operation-table {
  max-height: calc(100vh - 415px);
  color: var(--text-color);
}

.founded-operation {
  border: 1.5px solid var(--text-color) !important;
}

.table-th {
  line-height: 18px;
  height: 66px;
}

.operation {
  padding: 17px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-top: 5px;
    font-weight: 700;
  }
}

td {
  word-break: break-word;
}

th {
  padding-inline: 5px !important;
}

.operation-table__th_time,
.operation-table__cell_left,
.operation-table__cell_per-item,
.operation-table__cell_total,
.operation-table__row_result > * {
  position: sticky;
}

td.operation-table__cell_total,
td.operation-table__cell_per-item,
td.operation-table__cell_left,
.operation-table__row_result > * {
  background: var(--white);
  transition: all 0.2s ease;
}

.operation-table__row:hover
  :is(
    td.operation-table__cell_total,
    td.operation-table__cell_per-item,
    td.operation-table__cell_left,
    .operation-table__row_result > *
  ) {
  background-color: var(--primary-hover-light-color);
}

.operation-table__th_time,
.operation-table__cell_left {
  right: 0;
}

.operation-table__cell_per-item {
  right: 195px;
}

.operation-table__cell_total {
  right: 105px;
}

.operation-table__row_result > td.operation-table__td {
  bottom: 0;
}

.operation-table__td {
  position: relative;
}

.operation-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
  color: var(--text-color);
}

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 100px;
  --height: 100px;
}
</style>
