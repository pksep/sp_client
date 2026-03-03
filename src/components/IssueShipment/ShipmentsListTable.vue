<template>
  <div v-if="state.isShowShipments" :data-testid="props.dataTestid">
    <div class="main" data-testid="ShipmentsListTable-main">
      <div
        class="main_container"
        data-testid="ShipmentsListTable-mainContainer"
        :style="`width: ${props.width};`"
      >
        <div
          ref="scrollRef"
          class="scroll_right shipment_container"
          data-testid="ShipmentsListTable-mainContainer-Scroll"
        >
          <div
            v-if="state.loader"
            data-testid="ShipmentsListTable-mainContainer-Loader"
            style="width: 333px"
          >
            <MiniLoader />
          </div>
          <table v-else data-testid="ShipmentsListTable-Table">
            <thead>
              <tr data-testid="ShipmentsListTable-TableRow-Header">
                <th data-testid="ShipmentsListTable-TableRow-HeaderIcon">
                  <unicon fill="royalblue" name="check" />
                </th>
                <th data-testid="ShipmentsListTable-TableRow-HeaderOrder">
                  Заказ покупателя из задач на отгрузку
                </th>
                <th
                  data-testid="ShipmentsListTable-TableRow-HeaderDateByUrgency"
                >
                  Дата по срочности
                </th>
                <th
                  data-testid="ShipmentsListTable-TableRow-HeaderDateShipmentPlan"
                >
                  Дата план. отгрузки
                </th>
                <th
                  v-if="props.showProductName"
                  data-testid="ShipmentsListTable-TableRow-HeaderNameOfIzd"
                >
                  Наименование Изделия
                </th>
                <th
                  v-if="props.showBuyerName"
                  data-testid="ShipmentsListTable-TableRow-HeaderNameShip"
                >
                  Наименование Покупателя
                </th>
              </tr>
              <tr data-testid="ShipmentsListTable-TableRow-SearchRow">
                <th
                  colspan="4"
                  data-testid="ShipmentsListTable-TableRow-SearchHeader"
                >
                  <Search
                    data-testid="ShipmentsListTable-SearchInput"
                    :placeholder="'Поиск по номеру заказа'"
                    @unmount="keySearch"
                  />
                </th>
              </tr>
            </thead>
            <tbody data-testid="ShipmentsListTable-TableBody">
              <tr
                v-for="order of props.byCustomer.includes(
                  OrderTypeEnum.buyer
                ) && state.getShipments
                  ? state.getShipments
                  : []"
                :key="order.id"
                class="tooltip"
                :data-testid="`ShipmentsListTable-OrderRow${order.id}`"
                @mouseleave="mouseLeave"
              >
                <td
                  :data-testid="`ShipmentsListTable-OrderCheckbox${order.id}`"
                >
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    :data-testid="`ShipmentsListTable-TableRow-OrderCheckboxWrapper${order.id}`"
                  >
                    <p
                      :class="{
                        checkbox_block: true,
                        checkbox_block_select: isSelectShipment(order.id)
                      }"
                      :data-testid="`ShipmentsListTable-OrderCheckboxBlock${order.id}`"
                      @click="e => toSetOrders(order)"
                    ></p>
                  </div>
                </td>
                <td
                  class="td-row"
                  :data-testid="`ShipmentsListTable-OrderNumber${order.id}`"
                  @click="openShipments(order.id)"
                  @mouseover="tooltipInfo(order)"
                >
                  {{ order.number_order }}
                </td>
                <td
                  class="td-row"
                  :data-testid="`ShipmentsListTable-OrderUrgencyDate${order.id}`"
                  @click="openShipments(order.id)"
                >
                  {{ getLocalDate(order.date_by_urgency, '-') }}
                </td>
                <td
                  class="td-row"
                  :data-testid="`ShipmentsListTable-OrderPlanDate${order.id}`"
                  @click="openShipments(order.id)"
                >
                  {{ getLocalDate(order.date_shipments, '-') }}
                </td>
                <td
                  v-if="props.showProductName"
                  :data-testid="`ShipmentsListTable-OrderProductName${order.id}`"
                >
                  {{ order?.product?.name }}
                  <AlertTriangle
                    v-if="order?.product?.attention"
                    :text="order?.product?.description"
                  />
                  <DiscontinuedIcon v-if="order?.product?.discontinued" />
                </td>
                <td
                  v-if="props.showBuyerName"
                  :data-testid="`ShipmentsListTable-OrderBuyerName${order.id}`"
                >
                  {{ order?.buyer?.name }}
                </td>
              </tr>
              <tr
                v-if="state.metalloworing && state.metalloworing.length"
                data-testid="ShipmentsListTable-MetalloWroking"
              >
                <td
                  class="center"
                  colspan="3"
                  data-testid="ShipmentsListTable-MetalloWroking-TableCell"
                >
                  <strong data-testid="ShipmentsListTable-MetalloWroking-Title">
                    Заказ склада Металообработка
                  </strong>
                </td>
              </tr>
              <tr
                v-for="stockOrder of props.byCustomer.includes(
                  OrderTypeEnum.sclad
                ) && state.getStockOrders
                  ? state.getStockOrders
                  : []"
                :key="stockOrder.id"
                :data-testid="`ShipmentsListTable-StockOrder-Row${stockOrder.id}`"
                @click="openScladShipments(stockOrder)"
              >
                <td
                  :data-testid="`ShipmentsListTable-StockOrder-Checkbox${stockOrder.id}`"
                >
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    :data-testid="`ShipmentsListTable-StockOrder-CheckboxParent${stockOrder.id}`"
                  >
                    <p
                      :class="{
                        checkbox_block: true,
                        checkbox_block_select: isSelectStockOrder(stockOrder.id)
                      }"
                      :data-testid="`ShipmentsListTable-StockOrder-CheckboxParentParagraph${stockOrder.id}`"
                      @click.stop="e => toSetStockOrder(stockOrder)"
                    ></p>
                  </div>
                </td>
                <td
                  class="td-row"
                  :data-testid="`ShipmentsListTable-StockOrder-Number${stockOrder.id}`"
                >
                  {{ stockOrder.number_order }}
                </td>
                <td
                  class="td-row"
                  :data-testid="`ShipmentsListTable-StockOrder-UrgencyDate${stockOrder.id}`"
                >
                  {{ '-' }}
                </td>
                <td
                  class="td-row"
                  :data-testid="`ShipmentsListTable-StockOrder-PlanDate${stockOrder.id}`"
                >
                  {{ '-' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <td
      v-if="state.miniData"
      class="tooltiptext"
      data-testid="ShipmentsListTable-miniData-Tooltip"
    >
      <MiniLoader
        v-if="!state.shipmentsInfo"
        data-testid="ShipmentsListTable-miniData-miniLoader"
      />
      <table v-else data-testid="ShipmentsListTable-miniData-Table">
        <thead data-testid="ShipmentsListTable-miniData-TableHead">
          <tr data-testid="ShipmentsListTable-TableDataHead-Row">
            <th data-testid="ShipmentsListTable-TableDataHead-Izd">Изделие</th>
            <th data-testid="ShipmentsListTable-TableDataHead-Buyer">
              Покупатель
            </th>
          </tr>
        </thead>
        <tbody data-testid="ShipmentsListTable-TableBody">
          <tr data-testid="ShipmentsListTable-TableRow">
            <td data-testid="ShipmentsListTable-Table-ProductName">
              {{ state.shipmentsInfo?.product?.name || 'нет изделия' }}
            </td>
            <td data-testid="ShipmentsListTable-Table-BuyerName">
              {{ state.shipmentsInfo?.buyer?.name || 'нет поставщика' }}
            </td>
          </tr>
        </tbody>
      </table>
    </td>
    <ModalShipments
      :data-testid="`ShipmentsListTable-ModalShipments${state.shipId}`"
      :id-shipments="state.shipId"
      :open="state.keyModalShipments"
      @unmount-close="unmountCloseShipmentsModal"
    />
    <ModalWorker
      data-testid="ShipmentsListTable-ModalWorker"
      :open="state.isShowWorkerModal"
      :stock-order-id="state.stockOrderId"
      @unmount-close="unmountCloseWorkerModal"
    />
    <div
      v-if="
        props.musiltiSelect &&
        (state.multiSelectShipments.length ||
          state.multiSelectStockOrders?.length)
      "
      class="container__out-btn-control"
      data-testid="ShipmentsListTable-ContainerControl"
    >
      <div
        class="btn-control out-btn-control wh_20p"
        data-testid="ShipmentsListTable-ButtonControl"
      >
        <button
          class="btn-status btn-black"
          data-testid="ShipmentsListTable-ApplySelected-Button"
          @click="sendEmitMultiselect"
        >
          Применить выбранные
        </button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { ModelShipments } from '@pksep/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import { handleScroll } from '@/utils/pagination';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { IShipmentsListTableProps } from '@/components/IssueShipment/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const stockOrderStore = useStockOrderStore();
const shipmentsStore = useShipmentStore();

const props = withDefaults(defineProps<IShipmentsListTableProps>(), {
  modelsInclude: () => [],
  byCustomer: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad],
  showBuyerName: false,
  showProductName: false,
  musiltiSelect: false,
  showTooltip: true,
  width: '350px'
});

const emit = defineEmits([
  'unmount_set',
  'unmount_set_work',
  'clear_sets',
  'update_data',
  'unmountMultiselect'
]);

const state = reactive({
  currentPageShipments: 1,
  serchDataShipment: '',
  metalloworing: [],
  loader: false,

  keyModalShipments: null,
  isShowWorkerModal: false,

  shipmentsInfo: null,
  isShowShipments: true,

  miniData: false,

  getShipments: computed(() => shipmentsStore.getShipments),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  getShipmentsCount: computed(() => shipmentsStore.getShipmentsCount),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount),

  multiSelectShipments: [],
  multiSelectStockOrders: [],

  stockOrderId: 0,
  shipId: 0
});
const scrollRef = ref(null);

const mouseLeave = (): void => {
  state.miniData = false;
};

const sendEmitMultiselect = (): void => {
  const selectedArray = state.multiSelectShipments?.length
    ? state.multiSelectShipments
    : state.multiSelectStockOrders;
  emit('unmountMultiselect', selectedArray);
};

const fetchData = async (): Promise<void> => {
  const attributes = [];
  if (props.showProductName) attributes.push('productName');
  if (props.showBuyerName) attributes.push('buyerName');

  await Promise.all([
    shipmentsStore.fetchAllShipmentsListPagination(
      {
        searchString: state.serchDataShipment,
        modelsInclude: JSON.stringify(props.modelsInclude),
        attributes: attributes,
        page: state.currentPageShipments
      },
      true
    ),
    await stockOrderStore.fetchAllStockOrdersPagination({
      searchString: state.serchDataShipment,
      modelsInclude: JSON.stringify(props.modelsInclude),
      currentPage: state.currentPageShipments
    })
  ]);
};

const tooltipInfo = async (order: any): Promise<void> => {
  if (!props.showTooltip) return;

  state.miniData = true;
  state.shipmentsInfo = null;
  setTimeout(async () => {
    if (!state.miniData) return;

    const res = await shipmentsStore.fetchIncludesFolderSh({
      id: order.id,
      includes: ['product', 'buyer']
    });
    if (res) state.shipmentsInfo = res;
  }, 1000);
};

const openShipments = (_id: number): void => {
  state.miniData = false;
  state.shipId = _id;
  state.keyModalShipments = true;
};

const unmountCloseShipmentsModal = (): void => {
  state.keyModalShipments = false;
};

const isSelectShipment = (shipmentId: number): boolean =>
  props.musiltiSelect
    ? state.multiSelectShipments.find(ship => ship.id === shipmentId)
    : shipmentId === state.shipId;

const isSelectStockOrder = (stockOrderId: number): boolean =>
  props.musiltiSelect
    ? state.multiSelectStockOrders.find(item => item.id === stockOrderId)
    : stockOrderId === state.stockOrderId;

const toSetOrders = async (shipments: ModelShipments): Promise<void> => {
  state.miniData = false;

  if (props.musiltiSelect) {
    const findShipments = state.multiSelectShipments.find(
      ship => ship.id === shipments.id
    );
    if (findShipments) {
      state.multiSelectShipments = state.multiSelectShipments.filter(
        ship => ship.id !== shipments.id
      );
      return;
    }
  } else {
    if (state.shipId === shipments.id) {
      state.shipId = null;

      return;
    }

    state.shipId = shipments.id;
  }

  state.loader = true;
  const res = await shipmentsStore.fetchAllIzdToShipments(shipments.id);
  state.loader = false;

  res.cbed_ids = res.cbeds.map(cbed => cbed?.id).filter(Boolean);
  res.detal_ids = res.detals.map(detal => detal?.id).filter(Boolean);
  res.product_id = res?.productId;

  if (props.musiltiSelect) {
    state.multiSelectShipments.push(res);
    return;
  }

  emit('unmount_set', res);
  if (shipments.number_order) await keySearch(shipments.number_order, false);
};

const keySearch = async (str: string, filterByOrder = false): Promise<void> => {
  state.loader = true;
  state.serchDataShipment = str;
  state.currentPageShipments = 1;
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();
  if (filterByOrder) emit('update_data');
  await fetchData();
  state.loader = false;
};

const toSetStockOrder = (stockOrder: any): void => {
  if (props.musiltiSelect) {
    const findStockOrder = state.multiSelectStockOrders.find(
      ship => ship.id === stockOrder.id
    );
    if (findStockOrder) {
      state.multiSelectStockOrders = state.multiSelectStockOrders.filter(
        ship => ship.id !== stockOrder.id
      );

      return;
    }
  } else {
    if (stockOrder.id === state.stockOrderId) {
      state.stockOrderId = null;
      return;
    }

    state.stockOrderId = stockOrder.id;
  }

  stockOrder.cbed_ids = stockOrder.items
    .map(item => item?.cbed_id)
    .filter(Boolean);

  stockOrder.detal_ids = stockOrder.items
    .map(item => item?.detal_id)
    .filter(Boolean);

  stockOrder.product_ids = stockOrder.items
    .map(item => item?.product_id)
    .filter(Boolean);

  if (props.musiltiSelect) {
    state.multiSelectStockOrders.push(stockOrder);
    return;
  }

  emit('unmount_set_work', stockOrder);
};

const clearFilter = async (): Promise<void> => {
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();

  state.serchDataShipment = '';
  state.currentPageShipments = 1;
  state.keyModalShipments = null;
  state.stockOrderId = null;
  state.shipId = null;
  state.multiSelectShipments = [];
  state.multiSelectStockOrders = [];

  state.keyModalShipments = null;
  state.isShowWorkerModal = null;

  state.loader = true;
  await fetchData();
  state.loader = false;

  emit('clear_sets');
};

const openScladShipments = ({ id }): void => {
  if (!id) return;
  state.stockOrderId = id;
  state.isShowWorkerModal = true;
};

const unmountCloseWorkerModal = (): void => {
  state.isShowWorkerModal = false;
};

const paginationFetch = async (): Promise<void> => {
  state.loader = true;
  state.currentPageShipments++;
  await fetchData();
  state.loader = false;
};

const callPagination = (event: any): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getShipmentsCount + state.getStockOrdersCount,
    itemsLength: state.getShipments.length + state.getStockOrders.length,
    state: state,
    scrollElement: '.shipment_container'
  });
};

onMounted(async () => {
  state.loader = true;
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();
  await fetchData();
  scrollRef.value = document.querySelector('.shipment_container');
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
  state.loader = false;
});

onUnmounted(() => {
  state.miniData = false;
  state.serchDataShipment = '';
  state.currentPageShipments = 1;
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
defineExpose({
  clearFilter
});
</script>

<style scoped>
.main {
  top: 85px;
  position: sticky;
}

.scroll_right {
  height: 67vh;
}

.tooltiptext {
  background-color: #464646 !important;
  color: #fff;
  text-align: center;
  border-radius: 3px;
  padding: 5px 5px;
  z-index: 999;
  border-left: 3px solid rgba(61, 150, 34, 0.788);
  position: fixed;
  top: 100px;
}
</style>
