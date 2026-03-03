<template>
  <YTable
    ref="rootElement"
    data-testid="CommonTable-Table"
    @unmount-scroll="callPagination"
  >
    <template #colspan>
      <col v-if="props.changePrioryIdx" style="width: 50px" />

      <!-- checkbox -->
      <col style="width: 50px" />

      <!-- popover -->
      <col style="width: 28px" />

      <!-- № -->
      <col
        v-if="props.typeWorking === StockOrderType.metall"
        style="width: 32px"
      />

      <!-- Номер ПЗ -->
      <col style="width: 70px" />

      <!-- Изображение -->
      <col style="width: 140px" />

      <!-- Тип -->
      <col
        v-if="props.typeWorking === StockOrderType.ass"
        style="width: 60px"
      />

      <!-- Обозначение -->
      <col style="width: 140px" />

      <!-- Нааименование -->
      <col style="width: 220px" />

      <!-- № Заказа покупателя -->
      <col style="width: 110px" />

      <!-- Требуемое время готовности -->
      <col
        v-if="props.typeWorking === StockOrderType.metall"
        style="width: 100px"
      />

      <!-- Дата по срочности -->
      <col style="width: 100px" />

      <!-- Дата плановой отгрузки -->
      <col style="width: 100px" />

      <!-- Заказано -->
      <col style="width: 100px" />

      <!-- Запланировано по ПЗ -->
      <col style="width: 128px" />

      <!-- Доступно к планированиюю -->
      <col style="width: 144px" />

      <!-- Опрации -->
      <col style="width: 100px" />

      <!-- Готовность в % -->
      <col style="width: 125px" />

      <!-- Дефицит -->
      <col style="width: 100px" />

      <!-- Дефицит по ЗО -->
      <col style="width: 100px" />

      <!-- Дефицит по ПЗ -->
      <col v-if="typeWorking === StockOrderType.metall" style="width: 100px" />

      <!-- Общий дефицит по ПЗ -->
      <col v-if="typeWorking === StockOrderType.metall" style="width: 100px" />

      <!-- Время изгтовления 1 шт ч/мин -->
      <col style="width: 120px" />

      <!-- Потребность по ЗО -->
      <col style="width: 120px" />

      <!-- Свободное кол-во -->
      <col style="width: 120px" />

      <!-- СВОЕ кол-во -->
      <col style="width: 100px" />

      <!-- Время изготвления -->
      <col style="width: 120px" />
    </template>
    <template #head>
      <YHeadTableRow data-testid="CommonTable-Header-Columns">
        <YTableTh
          v-if="props.changePrioryIdx"
          class="common-table__th"
          data-testid="CommonTable-Header-Drag"
        />
        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Delete"
          style="cursor: pointer"
        >
          <div
            class="center_block checkbox_parent"
            data-testid="CommonTable-Row-Select-Container"
            @click.stop
          >
            <YCheckbox
              v-if="!props.deletePosition"
              data-testid="CommonTable-Row-Select-Checkbox"
              size="small"
              :model-value="isCheckedAll()"
              @update:model-value="selectAllItem"
            />
            <div v-else>
              <ResetButton @click="deleteAllItem" />
            </div>
          </div>
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Popover"
        />

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Number"
          >№</YTableTh
        >

        <YTableTh
          v-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-NumberPT"
          >Номер ПЗ сборки</YTableTh
        >

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Image"
          >Изображение</YTableTh
        >

        <YTableTh
          v-if="props.typeWorking === StockOrderType.ass"
          class="common-table__th"
          data-testid="CommonTable-Header-Product"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Article"
        >
          Обозначение
        </YTableTh>

        <YTableTh class="common-table__th" data-testid="CommonTable-Header-Name"
          >Наименование</YTableTh
        >

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-OrderNumber"
        >
          № Заказа покупателя
        </YTableTh>

        <YTableTh
          v-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-RequiredTimeToReady"
        >
          Требуемое время готовности
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-UrgencyDate"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-PlannedShipmentDate"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Ordered"
          >Заказано</YTableTh
        >

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-PlannedByPZ"
        >
          Запланировано по ПЗ
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-AvailableForPZ"
        >
          Доступно к планированию по ПЗ
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Operations"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Readiness"
        >
          Готовность в %
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Deficit"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-DeficitBySO"
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Дефицит по заказам на отгрузку"
            position="top-center"
          >
            Дефицит по ЗО
          </YTooltip>
        </YTableTh>

        <YTableTh
          v-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-DeficitByPT"
        >
          Дефицит по ПЗ
        </YTableTh>

        <YTableTh
          v-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-TotalDeficit"
        >
          Общий дефицит по ПЗ
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-ProductionTime"
        >
          Время изготовления &ensp;1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-DemandBySO"
        >
          Потребность по ЗО
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-FreeQauntity"
        >
          Свободное кол-во
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-MyQuantity"
          style="padding-inline: 20px"
        >
          СВОЕ кол-во
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-MyProductionTime"
        >
          Время изготовления СВОЕ ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search v-if="!props.deletePosition">
      <YSearch
        class="common-table__search"
        data-testid="CommonTable-Thead-SearchInput"
        placeholder="Поиск по обозначению и наименованию"
        style="width: 580px"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>
    <template #body>
      <Draggable
        class="table-yui-kit__body"
        group="operations"
        handle=".drag-handle"
        item-key="id"
        style="display: contents"
        tag="tbody"
        :disabled="!props.changePrioryIdx"
        :list="state.items"
        :move="dragleavePriory"
      >
        <template #item="{ element: item, index: inx }">
          <YTableRow
            class="td-row"
            :data-testid="`CommonTable-Row${item.id}`"
            @click="!props.deletePosition && toggleEntity(inx)"
          >
            <template v-if="!props.deletePosition || item.isSelected">
              <YTableTd
                v-if="props.changePrioryIdx"
                class="drag-handle"
                data-testid="CommonTable-Row-Select"
              >
                <div class="center_block" style="height: 100%">
                  <YIcon color="var(--text-light-color)" name="move" />
                </div>
              </YTableTd>

              <YTableTd class="center" data-testid="CommonTable-Row-Select">
                <div
                  class="center_block checkbox_parent"
                  data-testid="CommonTable-Row-Select-Container"
                  @click.stop
                >
                  <YTooltip
                    v-if="!props.deletePosition"
                    hint="Вы не можете ставить значение меньше единицы"
                    position="top-left"
                    :is-can-show="!item.myQuantity"
                  >
                    <YCheckbox
                      data-testid="CommonTable-Row-Select-Checkbox"
                      size="small"
                      :disabled="!item.myQuantity || !item.maxAvailable"
                      :model-value="item.isSelected"
                      @update:model-value="toggleEntity(inx)"
                    />
                  </YTooltip>

                  <YIcon
                    v-else
                    height="20px"
                    name="delete-small"
                    style="color: red"
                    width="20px"
                    @click="toggleEntity(inx)"
                  />
                </div>
              </YTableTd>

              <YTableTd
                data-testid="CommonTable-Row-Popover"
                @click.stop="togglePopover(item.id, $event)"
              >
                <div class="center_block">
                  <YPopover
                    data-testid="CommonTable-Row-Popover-Popover"
                    tooltip="Заказы и др."
                    :is-show="statePopovers.popoverOpen[item.id]"
                    :options="getItemPopovers(item)"
                    @click.stop="togglePopover(item.id, $event)"
                    @close="closePopover(item.id)"
                  />
                </div>
              </YTableTd>

              <!-- № -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-Number"
                style="padding: 0"
              >
                {{ inx + 1 }}
              </YTableTd>

              <!-- Номер ПЗ -->
              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                class="center"
                data-testid="CommonTable-Row-Number"
              >
                {{ item.productionTaskId || '-' }}
              </YTableTd>

              <!-- Изображение -->
              <YTableTd class="center" data-testid="CommonTable-Row-Image">
                <AvaTable :document-path="item?.entity?.ava_path" />
              </YTableTd>

              <!-- Тип -->
              <YTableTd
                v-if="props.typeWorking === StockOrderType.ass"
                class="center"
                data-testid="CommonTable-Row-Path"
              >
                <div class="center_block">
                  <YBadges
                    type="contrast-blue"
                    disabled
                    :text="item.typeIzd == IzdType.product ? 'ИЗД' : 'СБ'"
                  />
                </div>
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd
                data-testid="CommonTable-Row-Article"
                @dblclick="openInformationModal(item)"
              >
                {{
                  item.type_izd === IzdType.product
                    ? item.entity?.articl
                    : item.entity?.designation
                }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                class="link"
                data-testid="CommonTable-Row-Name"
                @click="openInformationModal(item)"
              >
                <TableNameCell
                  :attention="item.entity?.attention"
                  :description="item.entity?.description"
                  :discontinued="item.entity?.discontinued"
                >
                  {{ item.entity?.name }}
                </TableNameCell>
              </YTableTd>

              <!-- № заказа покупателя -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-UrgencyDate"
              >
                {{ item?.shipment?.number_order || '-' }}
              </YTableTd>

              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                class="center"
                data-testid="CommonTable-Row-requiredTimeToReady"
              >
                {{
                  item.actualStartTime
                    ? getLocalDateAndTime(item.actualStartTime, true)
                    : '-'
                }}
              </YTableTd>

              <!-- Дата по срочности -->
              <YTableTd class="center">
                {{ getLocalDate(item?.shipment?.date_by_urgency, '-') }}
              </YTableTd>

              <!-- Дата плановой отгрузки -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-PlannedShipmentDate"
              >
                {{ getLocalDate(item?.shipment?.date_shipments, '-') }}
              </YTableTd>

              <!-- Заказано -->
              <YTableTd class="center" data-testid="CommonTable-Row-Ordered">
                {{ moreMinNull(item.kolvo_shipments - item.kolvo_create) }}
              </YTableTd>

              <!-- Запланировано по ПЗ -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-PlannedByPZ"
              >
                <span>{{ item.countByProductionTask }}</span>
              </YTableTd>

              <!-- Доступно к планированию по ПЗ -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-AvailableForPZ"
              >
                {{ item.maxAvailable || 0 }}
              </YTableTd>

              <!-- Операции -->
              <YTableTd
                class="center link"
                data-testid="CommonTable-Row-Operations"
                @click="openOperationPath(item)"
              >
                {{ showOperationLength(item.entity) }}
              </YTableTd>

              <!-- Готовность в % -->
              <YTableTd class="center" data-testid="CommonTable-Row-Readiness">
                <div
                  class="center_block"
                  data-testid="CommonTable-Row-Readiness-CircleProgress-Wrapper"
                  style="gap: 10px"
                >
                  <YCircularProgress
                    data-testid="CommonTable-Row-Readiness-CircleProgress"
                    :percent="item.precentCreated || 0"
                  />
                  {{ item.precentCreated || 0 }}%
                </div>
              </YTableTd>

              <!-- Дефицит-->
              <YTableTd class="center" data-testid="CommonTable-Row-Deficit">
                {{ item.entity?.deficit }}
              </YTableTd>

              <!-- Дефицит по заказам склада-->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-DeficitBySO"
              >
                {{ item.shipmentDeficit }}
              </YTableTd>

              <!-- Дефицит по ПЗ-->
              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                class="center"
                data-testid="CommonTable-Row-Deficit"
                :class="{
                  'common-table__td_deficit': item.productionTaskDeficit < 0
                }"
              >
                {{ item.productionTaskDeficit || 0 }}
              </YTableTd>

              <!-- Общий дефицит по ПЗ-->
              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                class="center"
                data-testid="CommonTable-Row-Deficit"
                :class="{
                  'common-table__td_deficit':
                    item.globalProductionTaskDeficit < 0
                }"
              >
                {{ item.globalProductionTaskDeficit || 0 }}
              </YTableTd>

              <!-- Время изготовления 1 шт ч/мин -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-ProductionTime"
              >
                {{ getTimeMinutes(item.operationExecutionTime) }}
              </YTableTd>

              <!-- Потребность по заказам склада -->
              <YTableTd class="center" data-testid="CommonTable-Row-DemandBySO">
                {{ item.shipmentNeedsTotal || 0 }}
              </YTableTd>

              <!-- Свободное кол-во -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-FreeQuantity"
              >
                {{ item.freeQuantity }}
              </YTableTd>

              <!-- Свое кол-во -->
              <YTableTd class="center" data-testid="CommonTable-Row-MyQuantity">
                <YInputNumber
                  v-model="item.myQuantity"
                  class="minor"
                  size="small"
                  style="width: 52px"
                  is-integer
                  :max="item.maxAvailable"
                  :min="0"
                  @click.stop
                />
              </YTableTd>

              <!-- Время изготовления СВОЕГО КОЛ-ВО -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-MyProductionTime"
              >
                {{
                  getTimeMinutes(
                    timeComplitedForOperations(
                      item.entity?.techProcesses?.operations || [],
                      item.myQuantity
                    )
                  )
                }}
              </YTableTd>
            </template>
          </YTableRow>
        </template>
      </Draggable>
    </template>
  </YTable>
  <ModalOperationPathMetaloworking
    :data-testid="`CommonTable-ModalOperationPathMetaloworking${state.metalloworkingId}`"
    :metaloworking-id="state.metalloworkingId"
    :open="state.isShowMetalloworkinOperationModal"
    @unmount-close="unmountCloseModal"
  />
  <ModalOperationPath
    :assemble-id="state.assemblyId"
    :data-testid="`CommonTable-ModalOperationPath${state.assemblyId}`"
    :open="state.isShowAssembleOpearationModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalCbed
    :id="state.selectEntityId"
    :data-testid="`CommonTable-ModalCbed${state.selectEntityId}`"
    :open="state.isShowCbedModal"
    @unmount="unmountCloseModal"
  />
  <ModalProduct
    :id="state.selectEntityId"
    :data-testid="`CommonTable-ModalProduct${state.selectEntityId}`"
    :open="state.isShowProductModal"
    @unmount="unmountCloseModal"
  />
  <ModalDetal
    v-if="state.randomKeyDetalModal"
    :id="state.selectEntityId"
    :key="state.randomKeyDetalModal"
    :data-testid="`CommonTable-ModalDetal${state.selectEntityId}`"
  />
  <ModalShipmentsToIzed
    :id="state.selectEntityId"
    :data-testid="`CommonTable-ModalShipmentsToIzed${state.selectEntityId}`"
    :open="state.isShowOrders"
    :type="state.typeForShipment"
    @unmount-close="unmountCloseModal"
  />
  <ModalDescription
    :data-testid="`CommonTable-ModalDescription${state.selectEntityId}`"
    :open="state.isShowDescription"
    :parametrs="state.selectDescription"
    @unmount-close="unmountCloseModal"
  />
  <ModalAttachFileComponent
    v-model="state.selectedDocuments"
    :data-testid="`CommonTable-ModalAttachFileComponent${state.selectEntityId}`"
    :open="state.isShowDocument"
    @close="unmountCloseModal"
  />
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid';
import { computed, reactive, ref, watch } from 'vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { useUsersStore } from '@/stores/users';
import { ICommonTableProps } from './interfaces/common-table';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import {
  EntityTypes,
  IzdType,
  ModuleInclude,
  moreMinusNum,
  movingPositionsInArray,
  StockOrderType,
  timeComplitedForOperations
} from '@pksep/zod-shared';
import AvaTable from '@/UI/AvaTable';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import usePopover from '@/extensions/popover/use-popover';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import Draggable from 'vuedraggable';
import ResetButton from '@/UI/ResetButton.vue';
import { getTimeMinutes } from '@/utils/date/default-date';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';

const usersStore = useUsersStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const { closePopover, togglePopover, state: statePopovers } = usePopover();

const props = defineProps<ICommonTableProps>();

const emits = defineEmits([
  'unmount-change-position',
  'scroll',
  'unmount-search'
]);

const state = reactive({
  items: computed(() => props.items),
  metalloworkingId: null,
  isShowMetalloworkinOperationModal: false,
  assemblyId: null,
  isShowAssembleOpearationModal: null,

  selectEntityId: null,
  randomKeyDetalModal: null,
  isShowCbedModal: false,
  isShowProductModal: false,

  screenY: 0,

  typeForShipment: null,
  isShowOrders: false,
  selectedDocuments: [],
  isShowDocument: false,
  selectDescription: '',
  isShowDescription: false,
  watchUsersPosition: computed(() =>
    usersStore.getUsers.map(user => {
      return {
        ...user,
        positions: []
      };
    })
  ),
  entiesToStartProduction: 0
});

const rootElement = ref(null);

watch(
  () => state.items,
  (newVal, oldVal) => {
    if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
      state.entiesToStartProduction = state.items.reduce((quantity, item) => {
        return item.myQuantity >= 1 && item.maxAvailable
          ? quantity + 1
          : quantity;
      }, 0);
    }
  }
);

const isCheckedAll = () => {
  return state.items.every(
    item => item.isSelected || item.myQuantity < 1 || !item.maxAvailable
  );
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOpearationModal = false;
  state.isShowOrders = false;
  state.isShowDescription = false;
  state.isShowDocument = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.metalloworkingId = null;
};

const showOperationLength = (entity): void =>
  entity?.techProcesses?.operations?.length || 0;

const openOperationPath = (item): void => {
  if (!item.entity?.techProcesses.operations)
    return showMessage('', 'Нет Технологического процесса!', 'w');

  if (item.detal_id) {
    state.metalloworkingId = item.id;
    state.isShowMetalloworkinOperationModal = true;
  } else {
    state.assemblyId = item.id;
    state.isShowAssembleOpearationModal = uuidv4();
  }
};

const toggleEntity = (index: number): void => {
  if (state.items[index].myQuantity < 1 || !state.items[index].maxAvailable)
    return;

  state.items[index].isSelected = !state.items[index].isSelected;

  emitSelectPosition();
};

const selectAllItem = (): void => {
  const newVal = !isCheckedAll();

  if (state.entiesToStartProduction >= 100 && newVal)
    return showMessage(
      '',
      'Позиций слишком много, нельзя выбрать более 100 позиций сразу',
      'w'
    );

  for (const item of state.items) {
    if (item.myQuantity >= 1 && item.maxAvailable) {
      item.isSelected = newVal;
    }
  }

  emitSelectPosition();
};

const deleteAllItem = (): void => {
  for (const item of state.items) {
    if (item.myQuantity >= 1) {
      item.isSelected = false;
    }
  }

  emitSelectPosition();
};

const emitSelectPosition = (): void => {
  emits('unmount-change-position', state.items);
};

const openInformationModal = (item): void => {
  const { entity } = item;
  if (!entity) return showMessage('', 'Произошла ошибка при открытии', 'w');

  state.selectEntityId = entity.id;

  if (item?.type_izd) {
    if (item.type_izd === IzdType.cbed) state.isShowCbedModal = true;
    if (item.type_izd === IzdType.product) state.isShowProductModal = true;
    return;
  }

  state.randomKeyDetalModal = uuidv4();
};

const dragleavePriory = (event, inx: number): void => {
  const movingData = {
    items: state.items,
    inx,
    positionTo: event.positionTo
  };
  if (state.screenY && event.screenY) {
    if (state.screenY > event.screenY) {
      movingData.positionTo = 'top';
      state.items = movingPositionsInArray(movingData);
    }
    if (state.screenY < event.screenY) {
      movingData.positionTo = 'bottom';
      state.items = movingPositionsInArray(movingData);
    }
  }

  state.screenY = 0;
};

const moreMinNull = (num: number): number => moreMinusNum(num);

const getItemPopovers = (item: any) => {
  return [
    {
      value: 'Заказы',
      function: () => {
        state.selectEntityId = item.entity.id;
        state.typeForShipment = item.typeIzd;
        state.isShowOrders = true;
      }
    },
    {
      value: 'Документы',
      function: async () => {
        try {
          if (item.typeIzd === EntityTypes.detal) {
            const { documents } = await detalStore.getOneDetal({
              id: item.entity.id,
              modelsInclude: [ModuleInclude.document]
            });
            state.selectedDocuments = documents;
          } else if (item.typeIzd === EntityTypes.cbed) {
            const { documents } = await cbedStore.fetchIncludesCbed({
              id: item.entity.id,
              includes: ['documents']
            });
            state.selectedDocuments = documents;
          } else if (item.typeIzd === EntityTypes.product) {
            const { documents } = await productStore.fetchIncludesProduct({
              id: item.entity.id,
              includes: ['documents']
            });
            state.selectedDocuments = documents;
          }
          state.isShowDocument = true;
        } catch (error) {
          console.error(error);
        }
      }
    },
    {
      value: 'Примечание',
      function: () => {
        state.selectDescription = item.description;
        state.isShowDescription = true;
      }
    }
  ];
};

const callPagination = event => {
  emits('scroll', event);
};

const handleSearch = (q: string): void => {
  emits('unmount-search', q);
};
</script>

<style scoped>
:deep(.table__search-th) {
  height: 50px !important;
}

th.common-table__th {
  --th-horizontal-padding: 4px;
  overflow-wrap: anywhere;
}

.common-table__td_deficit {
  color: var(--error-dark-color);
}

.common-table__tooltip {
  width: 100%;
}

.common-table__search {
  position: sticky !important;
  left: 15px;
}
</style>
