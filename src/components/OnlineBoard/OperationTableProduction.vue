<template>
  <div data-testid="OperationTableProduction-root">
    <YTable
      class="operation-table"
      data-testid="OperationTableProduction-table"
      :column-count="
        (props.workingType === StockOrderType.ass ? 22 : 19) +
        getMaxLengthOperation
      "
      @unmount-scroll="handlePaginate"
    >
      <template #colspan>
        <!-- popover -->
        <col class="no-print" style="width: 28px" />

        <!-- № -->
        <col style="width: 60px" />

        <!-- Номер Пз -->
        <col style="width: 65px" />

        <!-- Дата выполнения -->
        <col style="width: 100px" />

        <!-- popover -->
        <col class="no-print" style="width: 28px" />

        <!-- Изображение -->
        <col style="width: 145px" />

        <!-- Обозначение -->
        <col style="width: 130px" />

        <!-- Наименование -->
        <col style="width: 160px" />

        <!-- Тип -->
        <col
          v-if="props.workingType === StockOrderType.ass"
          style="width: 50px"
        />

        <!-- Дата по срочности -->
        <col style="width: 100px" />

        <!-- Начал работ -->
        <col
          v-if="props.workingType === StockOrderType.ass"
          style="width: 100px"
        />

        <!-- Требуемое время готовности -->
        <col style="width: 100px" />

        <!-- Расчётная дата изготовления -->
        <col style="width: 110px" />

        <!-- Дата плановой отгрузки -->
        <col style="width: 100px" />

        <!-- Заказано по ПЗ -->
        <col style="width: 100px" />

        <!-- Заказано по всем ПЗ -->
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

        <!-- Все по ПЗ -->
        <col style="width: 90px" />

        <!-- Осталось на ЗП -->
        <col style="width: 105px" />
      </template>
      <template #head>
        <YHeadTableRow data-testid="OperationTableProduction-theadRow">
          <YTableTh
            class="no-print"
            data-testid="OperationTableProduction-Popover"
            rowspan="2"
            style="height: 30px"
          />

          <YTableTh
            data-testid="OperationTableProduction-thNumber"
            rowspan="2"
            style="height: 30px"
            >№</YTableTh
          >

          <YTableTh
            data-testid="OperationTableProduction-th-number-order"
            rowspan="2"
            style="height: 30px"
          >
            Номер ПЗ
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-th-date"
            rowspan="2"
            style="height: 30px"
          >
            Дата выполнения
          </YTableTh>

          <YTableTh
            class="no-print"
            data-testid="OperationTableProduction-Prodoction-Popover"
            rowspan="2"
            style="height: 30px"
          />

          <YTableTh
            id="th8"
            data-testid="OperationTableProduction-thImage"
            rowspan="2"
            style="height: 30px"
          >
            <p>Изображение</p>
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thDesignation"
            rowspan="2"
            style="height: 30px"
          >
            Обозначение
          </YTableTh>
          <YTableTh
            data-testid="OperationTableProduction-thName"
            rowspan="2"
            style="height: 30px"
            >Наименование</YTableTh
          >

          <YTableTh
            v-if="props.workingType === StockOrderType.ass"
            data-testid="OperationTableProduction-thType"
            rowspan="2"
            style="height: 30px"
          >
            Тип
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thUrgencyDate"
            rowspan="2"
            style="height: 30px"
          >
            Дата по срочности
          </YTableTh>

          <YTableTh
            v-if="props.workingType === StockOrderType.ass"
            data-testid="OperationTableProduction-startTime"
            rowspan="2"
            style="height: 30px"
          >
            Начало работ
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-calculateNeedsTime"
            rowspan="2"
            style="height: 30px"
          >
            Требуемое время готовности
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-calculatedCreateTime"
            rowspan="2"
            style="height: 30px"
          >
            Расчётная дата изготовления
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thPlanDate"
            rowspan="2"
            style="height: 30px"
          >
            Дата плановой отгрузки
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thOrdered"
            rowspan="2"
            style="padding-inline: 5px; height: 30px"
          >
            Заказано по ПЗ
          </YTableTh>
          <YTableTh
            data-testid="OperationTableProduction-thOrdered"
            rowspan="2"
            style="padding-inline: 5px; height: 30px"
          >
            Заказано по всем ПЗ
          </YTableTh>
          <YTableTh
            data-testid="OperationTableProduction-thOrdered"
            rowspan="2"
            style="height: 30px"
            >Заказано</YTableTh
          >

          <YTableTh
            v-if="props.workingType === StockOrderType.ass"
            data-testid="OperationTableProduction-thRendessToComplectation"
            rowspan="2"
            style="height: 30px"
          >
            Готово к комплектации
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thOperations-count"
            rowspan="2"
            style="height: 30px"
            >Операции</YTableTh
          >

          <YTableTh
            data-testid="OperationTableProduction-thOperations"
            rowspan="2"
            style="height: 30px"
            :colspan="getMaxLengthOperation"
          >
            Операции
          </YTableTh>

          <YTableTh
            class="operation-table__th operation-table__th_time"
            colspan="3"
            data-testid="OperationTableProduction-thExecutionTime"
            style="height: 30px"
            >Время выполнения ч.</YTableTh
          >
        </YHeadTableRow>

        <YHeadTableRow
          class="operation-table__head-row operation-table__head-row_time"
          data-testid="OperationTableProduction-theadRow-2"
        >
          <YTableTh
            class="operation-table__th operation-table__cell_per-item"
            data-testid="OperationTableProduction-thItemTime"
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
            data-testid="OperationTableProduction-thAllTime"
            style="
              color: var(--primary-color);
              height: 50px;
              padding-inline: 22px !important;
            "
          >
            Все по ПЗ
          </YTableTh>

          <YTableTh
            class="operation-table__th operation-table__cell_left"
            data-testid="OperationTableProduction-thLeftTime"
            style="
              color: var(--primary-color);
              height: 50px;
              padding-inline: 15px !important;
            "
          >
            Осталось на ПЗ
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
          v-for="(productionItem, inx) of props.items"
          :key="`${productionItem.id}_${inx}`"
          class="td-row operation-table__row"
          data-testid="OperationTableProduction-tbodyRow"
        >
          <template v-if="productionItem.productionCount">
            <!-- Действия -->
            <YTableTd
              class="center no-print"
              data-testid="OperationTable-Popover"
              :rowspan="productionItem.productionCount + 1"
              @click="openPopover(`${productionItem.id}-${inx}`)"
              @click.stop
            >
              <div class="center_block">
                <YPopover
                  tooltip="Производственные задания"
                  :is-show="state.openPopover[`${productionItem.id}-${inx}`]"
                  :options="[
                    {
                      value: 'Производственные задания',
                      function: () => dbClick(productionItem)
                    }
                  ]"
                  @close="
                    () =>
                      (state.openPopover[`${productionItem.id}-${inx}`] = false)
                  "
                />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-tdNumber"
              :rowspan="productionItem.productionCount + 1"
            >
              {{ productionItem.number }}
            </YTableTd>

            <!-- Номер по ПЗ -->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-tdDesignation"
              :rowspan="productionItem.productionCount + 1"
            >
              {{ productionItem.id }}
            </YTableTd>

            <!-- Дата выполнения -->
            <YTableTd
              data-testid="OperationTableProduction-tdDesignation"
              :rowspan="productionItem.productionCount + 1"
            >
              {{ dateToFormat(convertUTCToLocal(productionItem.dueData)) }}
            </YTableTd>
          </template>
          <template v-else-if="!!productionItem.id">
            <!-- Действия -->
            <YTableTd
              class="center border-left no-print"
              data-testid="OperationTable-Popover"
              :rowspan="1"
              @click.stop="togglePopover(inx, $event)"
            >
              <div class="center_block">
                <YPopover
                  tooltip="Заказы"
                  :is-show="statePopover.popoverOpen[inx]"
                  :options="[
                    {
                      value: 'Заказы',
                      function: () => openShipments(productionItem)
                    }
                  ]"
                  @click.stop="togglePopover(inx, $event)"
                  @close="closePopover(inx)"
                />
              </div>
            </YTableTd>

            <!-- Изображение -->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-tdImage"
              rowspan="1"
            >
              <TableImage
                class="operation-table__image"
                :ava-alt="productionItem.entity?.name"
                :ava-path="productionItem.entity?.ava_path"
              />
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              data-testid="OperationTableProduction-tdDesignation"
              :rowspan="1"
            >
              {{ productionItem.entity?.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              class="link"
              data-testid="OperationTableProduction-tdName"
              :rowspan="1"
              @click="openModal(productionItem)"
            >
              {{ productionItem.entity?.name }}
              <AlertTriangle
                v-if="productionItem?.entity?.attention"
                :text="productionItem?.entity?.description"
              />

              <DiscontinuedIcon v-if="productionItem.entity?.discontinued" />
            </YTableTd>

            <!-- Тип -->
            <YTableTd
              v-if="props.workingType === StockOrderType.ass"
              data-testid="OperationTableProduction-tdType"
              style="padding: 0"
              :rowspan="1"
            >
              <div class="center_block">
                <YBadges
                  type="contrast-blue"
                  disabled
                  readonly
                  :text="
                    productionItem?.type_izd === ActionEntityTypes.cbed
                      ? 'СБ'
                      : 'ИЗД'
                  "
                />
              </div>
            </YTableTd>

            <!-- Дата по срочности -->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-tdUrgencyDate"
              :rowspan="1"
            >
              {{ returnUrgencyDate(productionItem) }}
            </YTableTd>

            <!-- Начало работ -->
            <YTableTd
              v-if="props.workingType === StockOrderType.ass"
              class="center"
              data-testid="OperationTableProduction-tdUrgencyDate"
              :rowspan="1"
            >
              {{
                productionItem.startTime
                  ? getLocalDateAndTime(productionItem.startTime, true)
                  : '-'
              }}
            </YTableTd>

            <!-- Требуемое время готовности -->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-tdUrgencyDate"
              :rowspan="1"
            >
              {{
                productionItem.calculatedCreateTime
                  ? getLocalDateAndTime(
                      productionItem.calculatedCreateTime,
                      true
                    )
                  : '-'
              }}
            </YTableTd>

            <!-- Расчётная дата изготовления -->
            <YTableTd
              class="operation-table-production__td center"
              data-testid="OperationTableProduction-tdUrgencyDate"
              :class="[
                getAlertDateClass(
                  productionItem.calculateNeedsTime,
                  productionItem.calculatedCreateTime
                )
              ]"
              :rowspan="1"
            >
              {{
                productionItem.calculateNeedsTime
                  ? getLocalDateAndTime(productionItem.calculateNeedsTime, true)
                  : '-'
              }}

              <YIcon
                v-if="productionItem.isHasIncorrectDate"
                class="operation-table-production__icon operation-table-production__icon_time"
                height="16"
                name="time-attention"
                width="16"
              />
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-tdPlanDate"
              :rowspan="1"
            >
              {{ returnFirstDate(productionItem) }}
            </YTableTd>

            <!-- Заказано по ПЗ -->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-ActualCountByProduction"
              :rowspan="1"
            >
              {{ productionItem.actualCountByProduction }}
            </YTableTd>
            <!-- Заказано по ПЗ всего-->
            <YTableTd
              class="center"
              data-testid="OperationTableProduction-ActualCountByProduction"
              :rowspan="1"
            >
              {{ productionItem.actualCountByProductionTotal }}
            </YTableTd>

            <!-- Заказано -->
            <YTableTd
              class="center"
              :data-testid="`OperationTableProduction-ActualCount`"
            >
              <span>{{ productionItem.actualCount }}</span>
            </YTableTd>

            <!-- Готово к комплектации -->
            <YTableTd
              v-if="props.workingType === StockOrderType.ass"
              class="center"
              data-testid="OperationTableProduction-rendessToComplectation"
              :rowspan="1"
            >
              {{ productionItem.quantityToComplect || 0 }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              class="center link"
              :data-testid="`OperationTableProduction-OperationsCell`"
              @click="openOperationPath(productionItem)"
            >
              {{ showOperationLength(productionItem) }}
            </YTableTd>

            <!-- Операции -->
            <TableTdOperationExtension
              v-for="operInx of [...Array(getMaxLengthOperation).keys()]"
              :id="productionItem.operations?.[operInx]?.id"
              :key="`oper_${operInx}`"
              :count="productionItem.operations?.[operInx]?.actualCount"
              :date-execute="
                productionItem.operations?.[operInx]?.calculateNeedsTime
              "
              :execution-time="
                productionItem.operations?.[operInx]?.minutesToDo
              "
              :finished-count="
                productionItem.operations?.[operInx]?.markCreated
              "
              :is-correct-date="
                productionItem.operations?.[operInx]?.isCorrectDate
              "
              :is-has-material="productionItem?.isHasMaterial"
              :is-show-material-info="
                operInx === 0 &&
                productionItem.workingType === StockOrderType.metall
              "
              :main-time="productionItem.operations?.[operInx]?.mainTime"
              :start-time="productionItem?.startTime"
              @unmount-click="
                operationId =>
                  handleClickOnOperation(
                    operationId,
                    productionItem.productionTaskId,
                    productionItem?.id,
                    productionItem.workingType,
                    productionItem.actualCountByProductionTotal || 0
                  )
              "
            >
              {{ productionItem.operations?.[operInx]?.full_name }}
            </TableTdOperationExtension>

            <!-- 1 шт -->
            <YTableTd
              class="center operation-table__cell_per-item"
              data-testid="OperationTableProduction-tdItemTime"
            >
              {{ getTimeFromMinute(getExecutionTime(productionItem)) }}
            </YTableTd>

            <!-- Все по ПЗ -->
            <YTableTd
              class="center operation-table__cell_total"
              data-testid="OperationTableProduction-tdAllTime"
            >
              {{ getTimeFromMinute(getExecutionTime(productionItem, true)) }}
            </YTableTd>

            <!-- Осталось на ПЗ -->
            <YTableTd
              class="center operation-table__cell_left"
              data-testid="OperationTableProduction-tdLeftTime"
            >
              {{ getTimeFromMinute(getLeftTime(productionItem)) }}
            </YTableTd>
          </template>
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

          <!-- ИТОГО 1 шт -->
          <YTableTd
            class="operation-table__td operation-table__cell operation-table__cell_per-item center"
          >
            {{ getTimeFromMinute(totalTimePerItem || 0) }}
          </YTableTd>

          <!-- ИТОГО Все по ПЗ -->
          <YTableTd
            class="operation-table__td operation-table__cell operation-table__cell_total center"
          >
            {{ getTimeFromMinute(totalTime || 0) }}
          </YTableTd>

          <!-- ИТОГО Осталось на ПЗ -->
          <YTableTd
            class="operation-table__td operation-table__cell operation-table__cell_left center"
          >
            {{ getTimeFromMinute(totalRemainingTime || 0) }}
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalCbed
      :id="state.selectCbed?.id"
      :data-testid="`OperationTableProduction-ModalCbed${state.selectCbed?.id}`"
      :open="state.openCbed"
      @unmount="state.openCbed = false"
    />
    <ModalProduct
      :id="state.selectProduct?.id"
      :data-testid="`OperationTableProduction-ModalProduct${state.selectProduct?.id}`"
      :open="state.openProduct"
      @unmount="state.openProduct = false"
    />
    <ModalDetal
      v-if="state.openDetal"
      :id="state.selectDetal?.id"
      :data-testid="`OperationTableProduction-ModalDetal${state.selectDetal?.id}`"
      @unmount="state.openDetal = false"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :id="state.entityIdForShipment"
      :key="state.shipmentKey"
      :type="state.entityTypeForShipment"
    />

    <ModalOperationPathMetaloworking
      :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking${state.keyOperationPathModal}`"
      :metaloworking-id="state.metaloworkingId"
      :open="state.showOperationPathModal"
      @unmount-change-operations="unmountChangeOperations"
      @unmount-close="closeOperationModal"
      @unmount-mark-ban="unmountBanMark"
    />

    <ModalOperationPath
      :assembleId="state.assembleId"
      :data-testid="`OperationTable-PrintControls-ModalOperationPath${state.assembleId}`"
      :open="state.isShowAssembleOperationModal"
      @unmount-change-options="unmountChangeOperations"
      @unmount-close="closeOperationModal"
    />

    <ModalOperationByPt
      :entity-id="state.selectedEntityId"
      :entity-type="state.selecteEntityType"
      :open="state.isShowOperationByPtModal"
      :operation-id="state.selectedId"
      :production-task-id="state.selectProductionTaskId"
      @unmount-close="unmountCloseModal"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import {
  dateToFormat,
  StockOrderType,
  ActionEntityTypes,
  ModelMetaloworking,
  ModelAssemble,
  ModelOperation,
  ModelMarks,
  worksHors
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import {
  IOperationTableProduction,
  IOperationTableProductionEmit
} from './interfaces/interface';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalOperationPathMetaloworking from '../Metalloworking/ModalOperationPathMetaloworking.vue';
import { handleScroll } from '@/utils/pagination';
import { useProductionTaskStore } from '@/stores/production-task';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getTimeFromMinute } from '@/utils/time';
import usePopover from '@/extensions/popover/use-popover';
import TableImage from '@/UI/TableImage.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import getAlertDateClass from '@/utils/date/get-alert-date-class';

const productionTaskStore = useProductionTaskStore();
const { closePopover, togglePopover, state: statePopover } = usePopover();

const props = withDefaults(defineProps<IOperationTableProduction>(), {
  items: () => []
});

const emit = defineEmits<IOperationTableProductionEmit>();

const dynamicCountColumn = computed<number>(() => {
  let count = 16;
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
    const size = item.operations?.length || 0;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});
const state = reactive({
  page: props.page,
  selectCbed: null,
  cbedModalKey: null,
  selectProduct: null,
  productModalKey: null,
  selectDetal: null,
  detalModalKey: null,
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  openPopover: {},

  metaloworkingId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  isShowAssembleOperationModal: false,
  assembleId: null,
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
  entityIdForShipment: null,
  searchString: props.searchString,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardProductionCount)
});

const unmountCloseModal = (): void => {
  state.isShowOperationByPtModal = false;
  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
};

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

  if (!entityId) {
    showMessage('', 'Ошибка открытия модального окна', 'w');
    return;
  }

  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;
  state.isShowOperationByPtModal = true;
};

const openPopover = (id: string): void => {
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
  state.isShowAssembleOperationModal = false;
};

const dbClick = (item: any): void => {
  emit('unmount-dbclick', item);
};

const returnFirstDate = productionEntity => {
  return productionEntity?.entity?.actual_shipment?.id
    ? dateToFormat(
        convertUTCToLocal(
          productionEntity.entity.actual_shipment.date_shipments
        )
      )
    : '-';
};

const returnUrgencyDate = productionEntity => {
  return productionEntity?.entity?.actual_shipment?.date_by_urgency
    ? dateToFormat(
        convertUTCToLocal(
          productionEntity.entity.actual_shipment.date_by_urgency
        )
      )
    : '-';
};

const showOperationLength = entity => {
  return entity?.operations?.length || 0;
};

const openOperationPath = entity => {
  if (!entity.operations || !entity.operations?.length)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
    state.isShowAssembleOperationModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }

  state.keyOperationPathModal = random(1, 999);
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
  const time = operations.reduce((aggr, operation) => {
    const count = Math.max(operation.actualCount - operation.markCreated, 0);

    if (count) {
      const timePerOpertaion =
        count === 0 ? 0 : Math.ceil(worksHors(operation, count));

      aggr += timePerOpertaion;
    }

    return aggr;
  }, 0);

  return time;
};

const handleSearch = (val: string) => {
  emit('unmount-search', val);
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

const handlePaginate = () => {
  const paginationFetch = async () => {
    emit('unmount-pagination', ++state.page);
  };

  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAllCount,
    itemsLength: 0,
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
  line-height: 18px !important;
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
.border-left {
  border-left: 0.5px solid var(--border-color) !important;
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

.operation-table-production__td {
  position: relative;
}

.operation-table-production__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
  color: var(--text-color);
}
</style>
