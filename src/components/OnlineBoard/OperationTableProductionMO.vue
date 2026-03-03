<template>
  <YTable
    class="operation-table"
    data-testid="OperationTable-table"
    :column-count="20 + getMaxLengthOperation"
    @unmount-scroll="handlePaginate"
  >
    <template #colspan>
      <col class="no-print" style="width: 28px" />
      <col style="width: 60px" />
      <col style="width: 70px" />
      <col style="width: 100px" />
      <col style="width: 140px" />
      <col style="width: 100px" />
      <col style="width: 145px" />
      <col style="width: 110px" />
      <col style="width: 185px" />
      <col style="width: 100px" />
      <col style="width: 120px" />
      <col style="width: 90px" />
      <col style="width: 110px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col v-for="i in getMaxLengthOperation" :key="i" style="width: 135px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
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
          data-testid="OperationTable-thProductionTaskNumber"
          rowspan="2"
          style="height: 30px"
          >Номер ПЗ сборки</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thProductionTaskFinishDate"
          rowspan="2"
          style="height: 30px"
          >Дата выполнения ПЗ</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thResponsible"
          rowspan="2"
          style="height: 30px"
          >Сотрудник сборки</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thStartDate"
          rowspan="2"
          style="height: 30px"
          >Начало работ</YTableTh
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
          data-testid="OperationTable-thUrgencyDate"
          rowspan="2"
          style="height: 30px"
          >Требуемое время готовности</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thPlanDate"
          rowspan="2"
          style="height: 30px"
          >Расчетная дата изготовления</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thEditProductionTaskMO"
          rowspan="2"
          style="height: 30px"
          >Изменить ПЗ по МО</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thNeedDeficitCount"
          rowspan="2"
          style="height: 30px"
          >Дефицит по ПЗ</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thOrderedProductionTaskMO"
          rowspan="2"
          style="height: 30px"
          >Заказано по ПЗ МО</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thOrdered"
          rowspan="2"
          style="height: 30px"
          >Заказано</YTableTh
        >

        <YTableTh
          data-testid="OperationTable-thOperations-count"
          rowspan="2"
          style="height: 30px"
        >
          Операции
        </YTableTh>

        <YTableTh
          data-testid="OperationTable-thOperations"
          rowspan="2"
          style="height: 30px"
          :colspan="getMaxLengthOperation"
        >
          Операции
        </YTableTh>

        <YTableTh
          data-testid="OperationTable-thOperations-allProductionTaskCount"
          rowspan="2"
          style="height: 30px"
        >
          Все по заказу склада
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
        class="no-print"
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
        :key="`${item.productionTaskId}-${item.detalId}`"
        class="td-row operation-table__row"
        data-testid="OperationTable-tbodyRow"
      >
        <!-- Действия -->
        <YTableTd
          class="center no-print"
          data-testid="OperationTable-Popover"
          @click="openPopover(item.detalId)"
          @click.stop
        >
          <div class="center_block">
            <YPopover
              tooltip="Заказы и др."
              :is-show="state.openPopover[item.detalId]"
              :options="[
                {
                  value: 'Заказы',
                  function: () => openShipments(item)
                },
                {
                  value: 'Производственные задания',
                  function: () => {
                    state.selectProductionTaskId = item.productionTaskId;
                    state.isShowProductionTaskModal = true;
                  }
                },
                {
                  value: 'Принадлежность',
                  function: () =>
                    (state.selectNeedShipmentDetalId = item.detalId)
                },

                {
                  value: 'ПЗ по родителям',
                  function: () => {
                    handleClickOnParentPT(item.detalId);
                  }
                }
              ]"
              @close="() => (state.openPopover[item.detalId] = false)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="center" data-testid="OperationTable-tdNumber">
          {{ inx + 1 }}
        </YTableTd>

        <!-- Номер ПЗ сборки -->
        <YTableTd
          class="center"
          data-testid="OperationTable-tdProductionTaskNumber"
          >{{ item.productionTaskId }}</YTableTd
        >

        <!-- Дата выполнения ПЗ -->
        <YTableTd
          class="center"
          data-testid="OperationTable-tdProductionTaskFinishDate"
          >{{ getLocalDate(item.productionTaskDueDate) }}</YTableTd
        >

        <!-- Сотрудник сборки Пз -->
        <YTableTd class="center" data-testid="OperationTable-tdResponsible">{{
          item.productionTaskResponsibleUser?.name || '-'
        }}</YTableTd>

        <!-- Начало работ -->
        <YTableTd class="center" data-testid="OperationTable-tdStartDate">{{
          item.startTime ? getLocalDateAndTime(item.startTime, true) : '-'
        }}</YTableTd>

        <!-- Изображение -->
        <YTableTd class="center" data-testid="OperationTable-tdImage">
          <TableImage
            class="operation-table__image"
            :ava-alt="item?.detalAva"
            :ava-path="item?.detalAva"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd data-testid="OperationTable-tdDesignation">
          {{ item.detalDesignation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="link"
          data-testid="OperationTable-tdName"
          @click="openModal(item.detalId)"
        >
          {{ item.detalName }}
          <AlertTriangle
            v-if="item?.entity?.attention"
            :text="item?.entity?.description"
          />
          <DiscontinuedIcon v-if="item.entity?.discontinued" />
        </YTableTd>

        <!-- Требуемое время готовности -->
        <YTableTd class="center" data-testid="OperationTable-tdUrgencyDate">
          {{ item.startTime ? getLocalDateAndTime(item.startTime, true) : '-' }}
        </YTableTd>

        <!-- Расчетная дата изготовления -->
        <YTableTd
          class="operation-table-production-mo__td"
          data-testid="OperationTable-tdPlanDate"
          :class="[
            'center',
            getAlertDateClass(item.calculateNeedsTime, item.startTime)
          ]"
        >
          {{
            item.calculateNeedsTime
              ? getLocalDateAndTime(item.calculateNeedsTime, true)
              : '-'
          }}

          <YIcon
            v-if="item.isHasIncorrectDate"
            class="operation-table-production-mo__icon operation-table-production-mo__icon_time"
            height="16"
            name="time-attention"
            width="16"
          />
        </YTableTd>

        <!-- Изменить ПЗ по МО -->
        <YTableTd
          class="center"
          data-testid="OperationTable-tdEditProductionTaskMO"
        >
          -
        </YTableTd>

        <!-- Дефицит по ПЗ -->
        <YTableTd
          class="center"
          data-testid="OperationTable-tdNeedDeficitCount"
        >
          {{ item.deficitByDetal }}
        </YTableTd>

        <!-- Заказано по ПЗ МО -->

        <YTableTd
          class="center"
          data-testid="OperationTable-tdOrderedProductionTaskMO"
        >
          {{ item.shipmentByProductionTask || 0 }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd class="center" data-testid="OperationTable-tdOrdered">
          {{ item.actualCount }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          class="center"
          data-testid="OperationTable-tdOperations-count"
          :class="{ link: !!item.detalTechProcess?.operations?.length }"
          @click="openOperationPath(item)"
        >
          {{ item.detalTechProcess?.operations?.length || '-' }}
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
          :is-show-material-info="operInx === 0"
          :main-time="operation.mainTime"
          :start-time="item.startTime"
          @unmount-click="
            operationId =>
              handleClickOnOperation(
                operationId,
                item.productionTaskId,
                item.metalloworkingDetalId,
                StockOrderType.metall,
                item.shipmentByProductionTask || 0
              )
          "
        >
          {{ operation.full_name }}
        </TableTdOperationExtension>

        <!-- Все по заказу склада -->
        <YTableTd
          class="center"
          data-testid="OperationTable-tdOperations-allProductionTaskCount"
        >
          {{ item.deficitByStockOrder }}
        </YTableTd>

        <!-- 1 шт -->
        <YTableTd
          class="center operation-table__cell_per-item"
          data-testid="OperationTable-tdItemTime"
        >
          {{ getTimeFromMinute(item.totalTimePerItem) }}
        </YTableTd>

        <!-- Все по ПЗ -->
        <YTableTd
          class="center operation-table__cell_total"
          data-testid="OperationTable-tdAllTime"
        >
          {{ getTimeFromMinute(item.totalTime) }}
        </YTableTd>

        <!-- Осталось на ПЗ -->
        <YTableTd
          class="center operation-table__cell_left"
          data-testid="OperationTable-tdLeftTime"
        >
          {{ getTimeFromMinute(item.totalRemainingTime) }}
        </YTableTd>
      </YTableRow>

      <YTableRow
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

      <Teleport to="body">
        <ModalDetal
          :id="state.selectDetalId"
          :data-testid="`OperationTable-ModalDetal${state.selectDetalId}`"
          :open="state.openDetal"
          @unmount="state.openDetal = false"
        />

        <ModalShipmentsToIzed
          :id="state.entityIdForShipment"
          :open="state.isShowOrdersModal"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.metaloworkingId"
          :open="state.showOperationPathModal"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-close="unmountCloseModal"
          @unmount-mark-ban="unmountBanMark"
        />

        <ModalOneProductionTaskNew
          :id="state.selectProductionTaskId"
          :open="state.isShowProductionTaskModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectNeedShipmentDetalId"
          :open="!!state.selectNeedShipmentDetalId"
          :type="IzdType.detal"
          @unmount-close="state.selectNeedShipmentDetalId = null"
        />

        <ModalProductionTaskByParents
          :id="state.selectDetalId"
          :open="state.isShowProductionTaskByParentsModal"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationByPt
          :entity-id="state.selectedEntityId"
          :entity-type="state.selecteEntityType"
          :open="state.isShowOperationByPtModal"
          :operation-id="state.selectedId"
          :production-task-id="state.selectProductionTaskId"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import {
  StockOrderType,
  ModelOperation,
  ModelMarks,
  IGetDeficitsDetalByProductionTask,
  EntityTypes,
  IzdType
} from '@pksep/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import {
  IOperationTabelProps,
  IOperationTableEmit
} from '@/components/OnlineBoard/interfaces/interface';
import { handleScroll } from '@/utils/pagination';
import { useProductionTaskStore } from '@/stores/production-task';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { showMessage } from '@/utils';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getTimeFromMinute } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import ModalNeedShipmentsToSclad from '../Sclad/ModalNeedShipmentsToSclad.vue';
import ModalProductionTaskByParents from '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import getAlertDateClass from '@/utils/date/get-alert-date-class';

const props = defineProps<IOperationTabelProps>();

const emit = defineEmits<IOperationTableEmit>();

const productionTaskStore = useProductionTaskStore();

const dynamicCountColumn = computed<number>(() => {
  let count = 17;

  let countOperation = 1;

  for (const item of props.items) {
    countOperation = Math.max(
      countOperation,
      item.detalTechProcess?.operations?.length || 0
    );
  }

  count += countOperation;

  return count;
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.detalTechProcess?.operations?.length || 0;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const state = reactive({
  page: props.page,
  searchString: props.searchString,
  selectProduct: null,
  selectDetalId: null,
  selectNeedShipmentDetalId: null,
  selectedId: null,
  selectedEntityId: null,
  selecteEntityType: null,

  openDetal: false,
  entityTypeForShipment: StockOrderType.metall,
  openPopover: {},
  entityIdForShipment: null,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardCount),
  metaloworkingId: null,
  selectProductionTaskId: null,
  showOperationPathModal: false,
  isShowOrdersModal: false,
  isShowProductionTaskByParentsModal: false,
  isShowProductionTaskModal: false,
  isShowOperationByPtModal: false
});

const unmountBanMark = (mark: ModelMarks): void => {
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);
};

const unmountChangeOperations = (operations: ModelOperation[]): void => {
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);
};

/**
 * Обрабатывает клик по дейсвтию "ПЗ по родителям"
 *
 * Открывает модальное окно со список пз родителей
 * @param id
 */
const handleClickOnParentPT = (id: number): void => {
  state.selectDetalId = id;
  state.isShowProductionTaskByParentsModal = true;
};

const drawOperations = (item: IGetDeficitsDetalByProductionTask) => {
  const operations = item.detalTechProcess?.operations || [];
  const differenseSize = getMaxLengthOperation.value - operations?.length;
  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};

const openModal = (detalId: number) => {
  state.openDetal = true;
  state.selectDetalId = detalId;
};

const openShipments = (item: IGetDeficitsDetalByProductionTask): void => {
  state.entityIdForShipment = item.detalId;
  state.isShowOrdersModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const unmountCloseModal = (): void => {
  state.metaloworkingId = null;
  state.showOperationPathModal = false;
  state.isShowOrdersModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.selectDetalId = null;
  state.isShowOperationByPtModal = false;
  state.isShowProductionTaskModal = false;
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

const openOperationPath = (entity: IGetDeficitsDetalByProductionTask) => {
  if (
    !entity.detalTechProcess?.operations?.length ||
    !entity.metalloworkingDetalId
  )
    return showMessage('', 'Нет Технологической операции!', 'w');

  state.metaloworkingId = entity.metalloworkingDetalId;
  state.showOperationPathModal = true;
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
  max-height: calc(100vh - 369px);
  color: var(--text-color);
}

.founded-operation {
  border: 1.5px solid var(--text-color) !important;
}

.table-th {
  line-height: 18px !important;
}

.operation {
  padding: 6.5px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-block: 5px;
    gap: 5px;
    font-weight: 700;
  }

  & .operation-duration-time {
    font-size: 12px;
  }

  & .operation-end-time {
    font-weight: 400;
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

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 100px;
  --height: 100px;
}

.operation-table-production-mo__td {
  position: relative;
}

.operation-table-production-mo__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
  color: var(--text-color);
}
</style>
