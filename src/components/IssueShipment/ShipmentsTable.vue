<template>
  <div class="shipments-content" :data-testid="props.dataTestid">
    <div
      :class="{
        'in-modal': props.inModal,
        'is-sclad': props.isSclad
      }"
      :data-testid="`${props.dataTestid}-Table-Wrapper`"
    >
      <div class="table-section">
        <YTable
          id="tableshipments"
          class="shipments-table"
          :data-testid="`${props.dataTestid}-Table`"
          @unmount-scroll="
            e => nextTick(() => !props.inModal && callPagination(e))
          "
        >
          <template #head>
            <YHeadTableRow
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                v-if="props.enableSelecting"
                id="check"
                class="table-yui-kit__th colored"
                width="50"
                :data-testid="`${props.dataTestid}-Thead-Popover`"
              >
                <YCheckbox
                  v-if="!props.deleteIcon"
                  size="small"
                  :disabled="isDisableCheckedAll()"
                  :model-value="isCheckedAll()"
                  @update:model-value="checked => handleCheckAll(checked)"
                />
              </YTableTh>
              <YTableTh
                id="check"
                class="table-yui-kit__th colored"
                width="26"
                :data-testid="`${props.dataTestid}-Thead-CheckNoSetting`"
              >
                {{ ' ' }}
              </YTableTh>
              <YTableTh
                class="table-yui-kit__th colored"
                width="64"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                №
              </YTableTh>
              <YTableTh
                class="table-yui-kit__th colored"
                width="116"
                :data-testid="`${props.dataTestid}-Thead-Order`"
              >
                Заказ
              </YTableTh>
              <YTableTh
                class="table-yui-kit__th colored"
                width="119"
                :data-testid="`${props.dataTestid}-Thead-Article`"
              >
                Артикул изделия
              </YTableTh>
              <YTableTh
                class="table-yui-kit__th colored"
                :data-testid="`${props.dataTestid}-Thead-Name`"
                :width="props.inModal ? '190' : '251'"
              >
                Наименование изделия
              </YTableTh>
              <YTableTh
                class="table-yui-kit__th colored"
                width="69"
                :data-testid="`${props.dataTestid}-Thead-QuanityPies`"
              >
                Кол-во, шт
              </YTableTh>
              <YTableTh
                class="table-yui-kit__th colored"
                width="69"
                :data-testid="`${props.dataTestid}-Thead-QuanityDays`"
              >
                Кол-во дней
              </YTableTh>
              <YTableTh
                class="table-yui-kit__th colored"
                width="84"
                :data-testid="`${props.dataTestid}-Thead-RemainDays`"
              >
                Осталось дней
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                width="179"
                :data-testid="`${props.dataTestid}-Thead-Main`"
              >
                Основание
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                width="179"
                :data-testid="`${props.dataTestid}-Thead-Buyer`"
              >
                Покупатель
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                width="122"
                :data-testid="`${props.dataTestid}-Thead-LevelComplectation`"
              >
                Уровень комплектации
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                width="101"
                :data-testid="`${props.dataTestid}-Thead-Status`"
              >
                Статус
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                :data-testid="`${props.dataTestid}-Thead-DateByUrgency`"
                :width="props.inModal ? '157' : '181'"
              >
                Дата по срочности
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                style="padding-inline: 10px"
                width="119"
                :data-testid="`${props.dataTestid}-Thead-DatePlannedLoad`"
              >
                Дата плановой отгрузки
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                width="119"
                :data-testid="`${props.dataTestid}-Thead-DateFactShipments`"
              >
                Дата фактической отгрузки
              </YTableTh>

              <YTableTh
                v-if="props.inModal"
                class="table-yui-kit__th colored"
                width="120"
                :data-testid="`${props.dataTestid}-Thead-StartRequired`"
              >
                Н/Ч требуется
              </YTableTh>

              <YTableTh
                v-if="props.inModal"
                class="table-yui-kit__th colored"
                width="120"
                :data-testid="`${props.dataTestid}-Thead-StartComplete`"
              >
                Н/Ч выполнено
              </YTableTh>

              <YTableTh
                v-if="props.inModal"
                class="table-yui-kit__th colored"
                width="120"
                :data-testid="`${props.dataTestid}-Thead-StartPutIt`"
              >
                Н/Ч осталось
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th table-yui-kit__cell_time-on-mo colored"
                width="85"
                :data-testid="`${props.dataTestid}-Thead-TimeMetalloworking`"
              >
                Время на МО ч/мин
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th table-yui-kit__cell_time-on-assembly colored"
                width="90"
                :data-testid="`${props.dataTestid}-Thead-TimeAssemble`"
              >
                Время на сборку ч/мин
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th table-yui-kit__cell_total-time colored"
                width="120"
                :data-testid="`${props.dataTestid}-Thead-TimeAtAll`"
              >
                Общая трудоемкость ч/мин
              </YTableTh>
            </YHeadTableRow>
          </template>
          <template #search>
            <YSearch
              v-model="state.searchString"
              class="shipments-table__search"
              show-history
              :data-testid="`${props.dataTestid}-Thead-SearchInput`"
              :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
              @enter="keySearch"
            />
          </template>
          <template #body>
            <YTableRow
              v-for="(shipments, index) of state.getShipments"
              :key="shipments"
              :class="[
                'table-yui-kit__tr',
                {
                  'table-row_active': state.activedShipment?.id === shipments.id
                }
              ]"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${shipments.id}`"
              @click="() => handleActiveShipment(shipments)"
              @dblclick="() => openShipmentModal(shipments)"
            >
              <!-- checkbox -->
              <YTableTd
                v-if="props.enableSelecting"
                class="table-yui-kit__td center"
                width="50"
                @click.stop="checkShipments(shipments)"
              >
                <YIcon
                  v-if="props.deleteIcon"
                  class="red5"
                  name="delete-small"
                />
                <YCheckbox
                  v-else
                  size="small"
                  type="checkbox"
                  :disabled="isDisabledStatus(shipments.status)"
                  :model-value="isChecked(shipments.id)"
                  @click.stop
                  @update:model-value="checkShipments(shipments)"
                />
              </YTableTd>

              <!-- Действия -->
              <YTableTd
                class="p-5"
                width="26"
                :data-testid="`${props.dataTestid}-Tbody-Popover${shipments.id}`"
                @click="openPopover(shipments.id)"
                @click.stop
              >
                <YPopover
                  tooltip="Комплектация, примечание и др."
                  :data-testid="`${props.dataTestid}-Popover${shipments.id}`"
                  :is-show="state.openPopover[shipments.id]"
                  :options="[
                    {
                      value: 'Комплектация',
                      function: () => {
                        state.selectedShipment = shipments;
                        state.showShipmentComplectModal = true;
                      }
                    },
                    {
                      value: 'Примечание',
                      function: () => openDescription(shipments.description)
                    },
                    {
                      value: 'Накладная на комплектацию',
                      function: () => openWaybillModal(shipments)
                    }
                  ]"
                  @close="() => (state.openPopover[shipments.id] = false)"
                />
              </YTableTd>

              <!-- Номер -->
              <YTableTd
                class="table-yui-kit__td center"
                width="64"
                :data-testid="`${props.dataTestid}-Tbody-Number${shipments.id}`"
              >
                {{ index + 1 }}
              </YTableTd>

              <!-- Номер заказа -->
              <YTableTd
                class="table-yui-kit__td left"
                width="116"
                :data-testid="`${props.dataTestid}-Tbody-NumberOrder${shipments.id}`"
              >
                {{ shipments.number_order }}
              </YTableTd>

              <!-- Артикл -->
              <YTableTd
                class="table-yui-kit__td left"
                width="119"
                :data-testid="`${props.dataTestid}-Tbody-Article${shipments.id}`"
              >
                {{
                  shipments.product ? shipments.product.articl : 'Нет Изделия'
                }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                class="table-yui-kit__td left link"
                :data-testid="`${props.dataTestid}-Tbody-Name${shipments.id}`"
                :width="props.inModal ? '190' : '251'"
                @click.stop="handleClickName(shipments.product?.id)"
                @dblclick.stop="handleClickName(shipments.product?.id)"
              >
                <div
                  class="table-yui-kit__wrapper"
                  :data-testid="`${props.dataTestid}-Product-Wrapper`"
                >
                  {{ shipments.product ? shipments.product.name : 'Нет Изделия'
                  }}<AlertTriangle
                    v-if="shipments.product?.attention"
                    :text="shipments.product?.description"
                  />
                  <DiscontinuedIcon v-if="shipments.product?.discontinued" />
                </div>
              </YTableTd>

              <!-- Количество шт -->
              <YTableTd
                class="table-yui-kit__td center"
                width="69"
                :data-testid="`${props.dataTestid}-Product-Kol${shipments.id}`"
              >
                {{ shipments.kol }}
              </YTableTd>

              <!-- кол-во дней -->
              <YTableTd
                class="table-yui-kit__td center"
                width="69"
                :data-testid="`${props.dataTestid}-Product-DateOrder${shipments.id}`"
              >
                {{
                  dateDifferenceHandle(
                    shipments.date_order,
                    shipments.date_shipments
                  )
                }}
              </YTableTd>

              <!-- Осталось дней -->
              <YTableTd
                class="table-yui-kit__td center"
                width="84"
                :class="{ color_red: daysToGo(shipments.date_shipments) < 0 }"
                :data-testid="`${props.dataTestid}-Product-DateShipments${shipments.id}`"
              >
                {{ daysToGo(shipments.date_shipments) }}
              </YTableTd>

              <!-- Основное -->
              <YTableTd
                width="179"
                :class="{
                  'table-yui-kit__td left': true,
                  link: !!shipments.base
                }"
                :data-testid="`${props.dataTestid}-Tbody-ShipmentsBase${shipments.id}`"
                @click.stop="openDocuments(shipments)"
                @dblclick.stop="
                  e => {
                    if (shipments.base) {
                      e.stopPropagation();
                    }
                  }
                "
              >
                {{ shipments.base ? shortText(shipments.base) : '-' }}
              </YTableTd>

              <!-- Покупатель -->
              <YTableTd
                width="179"
                :class="{
                  'table-yui-kit__td left': true,
                  link: !!shipments.company
                }"
                :data-testid="`${props.dataTestid}-Tbody-Buyers${shipments.id}`"
                @click.stop="openBuyerModal(shipments.company_id)"
                @dblclick.stop="openBuyerModal(shipments.company_id)"
              >
                {{
                  shipments.company
                    ? toShortText(shipments.company.name, 50)
                    : 'нет'
                }}
              </YTableTd>

              <!-- Уровень комплектации -->
              <YTableTd
                class="table-yui-kit__td"
                width="122"
                :data-testid="`${props.dataTestid}-Tbody-CircleProgress${shipments.id}`"
              >
                <div
                  class="td-flex"
                  :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                >
                  <YCircularProgress
                    :data-testid="`${props.dataTestid}-CircleProgress`"
                    :percent="shipments?.lvl_complectation || 0"
                  />
                  {{ (shipments?.lvl_complectation || 0) + '%' }}
                </div>
              </YTableTd>

              <!-- Статус -->
              <YTableTd
                class="table-yui-kit__td left"
                width="100"
                :data-testid="`${props.dataTestid}-Tbody-Status${shipments.id}`"
              >
                <YBadges
                  v-if="!!shipments.status"
                  class="badge"
                  disabled
                  readonly
                  :data-testid="`${props.dataTestid}-Status-Badge`"
                  :text="shipments.status"
                  :type="
                    {
                      Удалено: 'pink',
                      Отгружено: 'green',
                      Заказано: 'orange',
                      Просрочено: 'red'
                    }[shipments.status]
                  "
                />
              </YTableTd>

              <!-- Дата по срочности -->
              <YTableTd
                class="table-yui-kit__td left calendar__td"
                :data-testid="`${props.dataTestid}-Tbody-DateByUrgency${shipments.id}`"
                :width="props.inModal ? '157' : '181'"
              >
                <span v-if="props.inModal || props.isSclad">{{
                  getLocalDate(shipments.date_by_urgency)
                }}</span>
                <UrgencyCalendar
                  v-else
                  :data-testid="`${props.dataTestid}-UrgencyCalendar`"
                  :date="shipments.date_by_urgency"
                  :shipment-id="shipments.id"
                />
              </YTableTd>

              <!-- Дата плановой отгрузки -->
              <YTableTd
                class="table-yui-kit__td left"
                width="119"
                :data-testid="`${props.dataTestid}-Tbody-DateShipments${shipments.id}`"
              >
                {{ getLocalDate(shipments.date_shipments) }}
              </YTableTd>

              <!-- Дата фактической отгрузки -->
              <YTableTd
                class="table-yui-kit__td left"
                width="119"
                :data-testid="`${props.dataTestid}-Tbody-DateShipmentsFakt${shipments.id}`"
              >
                {{
                  shipments.sh_complits?.[0]?.date_shipments_fakt &&
                  shipments.status === 'Отгружено'
                    ? getLocalDate(shipments.sh_complits[0].date_shipments_fakt)
                    : '-'
                }}
              </YTableTd>

              <!-- Время на МО ч/мин -->
              <YTableTd
                class="table-yui-kit__td table-yui-kit__cell_time-on-mo center"
                width="85"
                :data-testid="`${props.dataTestid}-Product-DateShipments${shipments.id}`"
              >
                {{
                  calculateProducitonTime(
                    shipments?.product?.production_time_metalloworking
                  )
                }}
              </YTableTd>

              <!-- Время на сборку ч/мин -->
              <YTableTd
                class="table-yui-kit__td table-yui-kit__cell_time-on-assembly center"
                width="90"
                :data-testid="`${props.dataTestid}-Product-DateShipments${shipments.id}`"
              >
                {{
                  calculateProducitonTime(
                    shipments?.product?.production_time_assemble
                  )
                }}
              </YTableTd>

              <!-- Общая трудоемкость ч/мин -->
              <YTableTd
                class="table-yui-kit__td table-yui-kit__cell_total-time center"
                width="104"
                :data-testid="`${props.dataTestid}-Product-DateShipments${shipments.id}`"
              >
                {{ calculateTotalProducitonTime(shipments?.product) }}
              </YTableTd>

              <YTableTd
                v-if="props.inModal"
                class="table-yui-kit__td"
                width="120"
                :data-testid="`${props.dataTestid}-Tbody-StartRequired${shipments.id}`"
              >
                -
              </YTableTd>
              <YTableTd
                v-if="props.inModal"
                class="table-yui-kit__td"
                width="120"
                :data-testid="`${props.dataTestid}-Tbody-StartComplete${shipments.id}`"
              >
                -
              </YTableTd>
              <YTableTd
                v-if="props.inModal"
                class="table-yui-kit__td"
                width="120"
                :data-testid="`${props.dataTestid}-Tbody-StartPutIt${shipments.id}`"
              >
                -
              </YTableTd>
            </YTableRow>

            <YTableRow
              v-if="state.getShipments?.length"
              class="table-yui-kit__tr table-yui-kit__tr_total"
              :data-testid="`${props.dataTestid}-Tbody-Total`"
            >
              <YTableTd
                class="table-yui-kit__td table-yui-kit__td_result"
                colspan="15"
                :data-testid="`${props.dataTestid}-Tbody-Total-Result`"
              >
                Итого:
              </YTableTd>

              <!-- Время на МО ч/мин -->
              <YTableTd
                class="table-yui-kit__td center table-yui-kit__cell_time-on-mo"
                :data-testid="`${props.dataTestid}-Tbody-Total-TimeOnMO`"
              >
                {{ state.totalMetalloworkingTime }}
              </YTableTd>

              <!-- Время на сборку ч/мин -->
              <YTableTd
                class="table-yui-kit__td center table-yui-kit__cell_time-on-assembly"
                :data-testid="`${props.dataTestid}-Tbody-Total-TimeOnAssembly`"
              >
                {{ state.totalAssemblyTime }}
              </YTableTd>

              <!-- Общая трудоемкость ч/мин -->
              <YTableTd
                class="table-yui-kit__td center table-yui-kit__cell_total-time"
                :data-testid="`${props.dataTestid}-Tbody-Total-TotalTime`"
              >
                {{ state.totalTime }}
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
      <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
      <ModalDescription
        :data-testid="`${props.dataTestid}-ModalDescription`"
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        @close="state.showDescriptionModal = false"
      />
      <ModalOpenFile
        :data-testid="`${props.dataTestid}-ModalOpenFile`"
        :open="state.isShowFileModal"
        :parametrs="state.itemFiles"
        @unmount-close="unmountCloseModal"
      />
      <ModalShipmentComplect
        v-if="state.showShipmentComplectModal"
        :data-testid="`${props.dataTestid}-ModalShipmentComplect`"
        :shipment="state.selectedShipment"
        @close="state.showShipmentComplectModal = false"
      />
      <ModalShipments
        :data-testid="`${props.dataTestid}-ModalShipment`"
        :idShipments="state.selectedShipment?.id"
        :open="state.showModalShipments"
        :shipmentSclad="props.isSclad"
        @unmount-close="unmountCloseShipmentModal"
        @unmount_shpment="unmount_shpment"
      />
      <ModalAddWaybill
        :assemblyId="state.selectedAss?.id"
        :data-testid="`${props.dataTestid}-ModalAddWaybill`"
        :open="state.showWaybill"
        :type-open="'see'"
        @close="state.showWaybill = false"
      />
      <ModalProduct
        :id="state.selectedProductId"
        :data-testid="`${props.dataTestid}-ModalProduct`"
        :open="state.isShowProductModal"
        @unmount="unmountCloseModal"
      />
      <ModalCompany
        :id="state.modalBuyerId"
        :data-testid="`${props.dataTestid}-ModalCompany`"
        :open="state.showModalBuyer"
        @close="state.showModalBuyer = false"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { showMessage, toShortText } from '@/utils/';
import {
  IzdType,
  ModelShipments,
  ProductionTimeType,
  OperationTime,
  ModelProduct,
  IPaginationReturnData
} from '@pksep/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalDescription from '@/UI/ModalDescription';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import { reactive, computed, watch, onMounted, nextTick, ref } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { IShipmentsTableProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalShipmentComplect from '@/components/IssueShipment/ModalShipmentComplect.vue';
import UrgencyCalendar from '@/components/IssueShipment/UrgencyCalendar.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import Loader from '@/UI/Loader.vue';
import { useAssembleStore } from '@/stores/assemble';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { getTimeFromMinute } from '@/utils/time';
import { getLocalDate } from '@/utils/date/date-to-locale';

const shipmentsStore = useShipmentStore();
const assembleStore = useAssembleStore();

const emit = defineEmits(['unmount', 'select', 'delete', 'setProps']);
const props = withDefaults(defineProps<IShipmentsTableProps>(), {
  shipmentStatus: () => [statusShipment.done, statusShipment.overbue],
  enableSelecting: false,
  deleteIcon: false,
  dataTestid: 'Shipment'
});

const state = reactive({
  selectedShipment: null,
  activedShipment: null,
  tr: null,
  openPopover: {},
  select_tr: null,
  description_show: false,
  disabledStatuses: ['Отгружено', 'Удалено'],

  arrShipmentsState: [],

  isShowProductModal: false,
  showDescriptionModal: false,
  isShowFileModal: false,
  description: '',

  itemFiles: null,
  range: {
    start: null,
    end: null
  },

  loader: false,

  showModalShipments: false,
  showShipmentComplectModal: false,
  isScrolling: false,
  enumShipments: ['Заказано', 'Удалено', 'Отгружено', 'Просрочено'],
  sortStatusFromProps: [statusShipment.order, statusShipment.overbue],
  currentPage: 0,
  buyerIdFromProps: 0,
  searchString: '',
  searchEnteredString: '',
  showWaybill: false,
  selectedAss: null,
  getShipmentsCount: 0,
  getShipments: computed(() => rawShipments.value),
  selectedProductId: null,
  modalBuyerId: null,
  showModalBuyer: false,
  selectedShipments: [],
  totalMetalloworkingTime: getTimeFromMinute(0),
  totalAssemblyTime: getTimeFromMinute(0),
  totalTime: getTimeFromMinute(0)
});

const rawShipments = ref<ModelShipments[]>([]);

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.selectedProductId = null;
  state.isShowFileModal = false;
};

const isDisabledStatus = (status: string) =>
  state.disabledStatuses.includes(status);

watch(
  [
    () => props.range?.start,
    () => props.range?.end,
    () => props.shipmentStatus
  ],
  async ([newStart, newEnd, newStatus], [oldStart, oldEnd, oldStatus]) => {
    const rangeChanged = newStart !== oldStart || newEnd !== oldEnd;
    const statusChanged =
      JSON.stringify(oldStatus) !== JSON.stringify(newStatus);

    if (rangeChanged || statusChanged) {
      state.loader = true;

      if (rangeChanged) {
        state.range = props.range;
      }

      if (statusChanged) {
        state.sortStatusFromProps = props.shipmentStatus;
      }

      clearShipments();
      state.currentPage = 0;

      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => props.buyerId,
  async newValue => {
    state.loader = true;
    clearShipments();
    state.currentPage = 0;
    state.buyerIdFromProps = newValue;
    await updateData();
    state.loader = false;
  }
);

watch(
  () => props.shipments,
  () => (state.selectedShipments = [])
);

const unmount_shpment = async () => {
  emit('unmount');
  shipmentsStore.pushAddShipments(state.arrShipmentsState);
};

const updateClearPagination = async () => {
  state.loader = true;
  state.currentPage = 0;
  await updateData();
};

const handleClickName = (id?: number): void => {
  if (!id) return;
  state.selectedProductId = id;
  state.isShowProductModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const keySearch = async (str: string): Promise<void> => {
  if (!props.enableSelecting) {
    clearShipments();
    state.currentPage = 0;
    state.searchString = str;
    await updateData();
  } else {
    state.searchEnteredString = str;
  }
};

const handleActiveShipment = (shipment: ModelShipments): void => {
  if (props.deleteIcon) return;
  if (props.enableSelecting) {
    checkShipments(shipment);
  } else {
    if (state.activedShipment === shipment) {
      state.activedShipment = null;
      emit('unmount', null);
    } else {
      state.activedShipment = shipment;
      emit('unmount', shipment);
    }
  }
};

const openShipmentModal = (shipment: ModelShipments): void => {
  if (!props.inModal) {
    state.selectedShipment = shipment;
    state.arrShipmentsState = state.getShipments;
    state.showModalShipments = true;
  }
};

const unmountCloseShipmentModal = (): void => {
  state.showModalShipments = false;
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.description = description;
};

const dateDifferenceHandle = (date1: string, date2: string) => {
  const diffInMillis =
    new Date(new Date(date2).setHours(0, 0, 0, 0)).getTime() -
    new Date(new Date(date1).setHours(0, 0, 0, 0)).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const calculateProducitonTime = (operationTime: ProductionTimeType): string => {
  if (!operationTime) return getTimeFromMinute(0);

  const productionTime = new OperationTime(operationTime);

  return getTimeFromMinute(productionTime.count);
};

const calculateTotalProducitonTime = (entity: ModelProduct): string => {
  if (!entity) return getTimeFromMinute(0);

  const productionTimeAssemble = new OperationTime(
    entity.production_time_assemble
  );
  const productionTimeMetalloworking = new OperationTime(
    entity.production_time_metalloworking
  );

  const totalProductionTime =
    productionTimeAssemble.count + productionTimeMetalloworking.count;

  return getTimeFromMinute(totalProductionTime);
};

const daysToGo = (isoDateString: string) => {
  const different = dateDifferenceHandle(
    new Date().toISOString(),
    isoDateString
  );
  return different;
};

const openDocuments = async (shipments: ModelShipments) => {
  if (!shipments.base) return;

  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.itemFiles = doc;
        state.isShowFileModal = true;
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const openBuyerModal = async (buyerId: number) => {
  state.showModalBuyer = true;
  state.modalBuyerId = buyerId;
};

const clearAllFilters = async () => {
  shipmentsStore.clearFilters();
  clearShipments();
  state.loader = true;
  state.currentPage = 0;
  state.sortStatusFromProps = [statusShipment.order, statusShipment.overbue];
  state.buyerIdFromProps = 0;
  state.searchString = '';
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  if (state.currentPage === 0) {
    state.activedShipment = null;
    emit('unmount', null);
  }

  const res = await shipmentsStore.fetchShipmentsPagination({
    offset: state.currentPage,
    parentId: props?.parentId || null,
    status: props.shipmentStatus,
    dateRange: getTimeForRequest(state.range),
    companyId: state.buyerIdFromProps,
    searchStr: state.searchString
  });

  concatShipmentsPagination(res);

  if (Array.isArray(props.shipments)) {
    emit('setProps', shipmentsStore.getShipments.slice(0));
  }

  const { assembleTime, metaloworkingTime, totalTime } =
    res.resultProductionTime;

  state.totalTime = getTimeFromMinute(totalTime);
  state.totalAssemblyTime = getTimeFromMinute(assembleTime);
  state.totalMetalloworkingTime = getTimeFromMinute(metaloworkingTime);
  state.loader = false;
};

const concatShipmentsPagination = (
  result: IPaginationReturnData<ModelShipments>
) => {
  rawShipments.value = [...rawShipments.value, ...result.rows];
  state.getShipmentsCount = result.rows.length ? result.count : 0;
};

const clearShipments = (): void => {
  rawShipments.value = [];
  state.getShipmentsCount = 0;
};

const paginationFetch = async () => {
  if (state.getShipments.length) {
    state.loader = true;
    state.currentPage += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getShipmentsCount,
    itemsLength: state.getShipments.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const shortText = (str: string) => {
  if (str?.length > 50) {
    return str.slice(0, 47) + '...';
  }

  return str;
};

const openWaybillModal = async shipments => {
  state.loader = true;
  const { productId } = shipments;
  const assembly = await assembleStore.fetchAsseblyByIzdId({
    id: productId,
    typeIzd: IzdType.product
  });
  state.loader = false;
  if (!assembly)
    return showMessage('', 'У данного изделия нет запущенной сборки', 'w');
  state.showWaybill = true;
  state.selectedAss = assembly;
};

const isChecked = (id: number) =>
  state.selectedShipments.some(p => p.id === id);

const checkShipments = (shipment: ModelShipments) => {
  if (props.deleteIcon) {
    emit('delete', shipment);
    return;
  }

  if (isDisabledStatus(shipment.status)) {
    return;
  }

  if (!isChecked(shipment.id)) {
    state.selectedShipments = [...state.selectedShipments, shipment];
  } else {
    state.selectedShipments = [
      ...state.selectedShipments.filter(p => p.id !== shipment.id)
    ];
  }

  emit('select', state.selectedShipments);
};

const isDisableCheckedAll = () => {
  return (
    state.getShipments.filter(sh => !isDisabledStatus(sh.status)).length === 0
  );
};

const isCheckedAll = () => {
  const filteredShipmentIds = state.getShipments
    .filter(sh => !isDisabledStatus(sh.status))
    .map(sh => sh.id)
    .sort();

  const selectedShipmentIds = state.selectedShipments.map(sh => sh.id).sort();

  return (
    filteredShipmentIds.length > 0 &&
    filteredShipmentIds.every(id => selectedShipmentIds.includes(id))
  );
};

const handleCheckAll = (checked: boolean) => {
  if (checked) {
    state.selectedShipments = state.getShipments.filter(
      sh => !isDisabledStatus(sh.status)
    );
  } else {
    state.selectedShipments = [];
  }

  emit('select', state.selectedShipments);
};

onMounted(async () => {
  rawShipments.value = props.shipments
    ? props.shipments?.filter(
        sh =>
          sh.product?.name
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.product?.articl
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.number_order
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase())
      )
    : [];

  if (!props.shipments) {
    clearShipments();
    await updateData();
  }
});

defineExpose({
  clearAllFilters,
  updateClearPagination
});
</script>

<style scoped>
div.shipments-content {
  &:not(:has(.in-modal)).is-sclad {
    height: fit-content;
    max-height: calc(100vh - 318px);
  }

  &:not(:has(.is-sclad)):not(:has(.in-modal)) {
    height: calc(100vh - 290px);
    background-color: var(--white);
    border-radius: 10px;

    .shipments-table {
      max-height: calc(100vh - 300px);
    }
  }

  & .is-sclad {
    & .table-section {
      background-color: var(--white);
      border-radius: 10px;
    }
  }
}

.shipments-table {
  max-height: calc(100vh - 320px);
  color: var(--text-color);

  & th {
    line-height: 18px;
    height: 66px;

    --th-horizontal-padding: 4px;
  }

  & td {
    width: 100px;
    word-break: break-word;
  }

  & .td-flex {
    margin-left: 22px;
    display: flex;
    gap: 10px;

    & > div {
      margin: 0;
    }
  }

  & .icon-yui-kit.red5 {
    color: var(--color, var(--error-color));
  }
}

.shipments-table__search {
  max-width: 590px;
  height: 40px !important;
}

.table-yui-kit__wrapper {
  display: flex;
  align-items: center;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
}

:deep(.date-picker-yui-kit__header-btn) {
  height: 32px;
}

:deep(.badge .badges-text) {
  padding: 2px 4px 4px 5px;
}

td.calendar__td {
  hyphens: auto;
}

.table-yui-kit__cell_time-on-assembly,
.table-yui-kit__cell_time-on-mo,
.table-yui-kit__cell_total-time {
  position: sticky;
  right: 0;
}

.table-yui-kit__cell_time-on-assembly {
  right: 120px;
}

.table-yui-kit__cell_time-on-mo {
  right: 210px;
}

td:is(
    .table-yui-kit__cell_time-on-assembly,
    .table-yui-kit__cell_time-on-mo,
    .table-yui-kit__cell_total-time
  ) {
  background-color: var(--white);
}

.table-yui-kit__tr_total {
  position: sticky;
  bottom: 0;
}

.table-yui-kit__tr_total td {
  background-color: var(--white);
}

.table-yui-kit__tr:nth-child(2n) td {
  background-color: var(--background-light-color);
}

.table-yui-kit__td_result {
  font-size: 16px;
  font-weight: 700;
}
</style>
