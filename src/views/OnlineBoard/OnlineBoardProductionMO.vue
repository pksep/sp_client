<template>
  <BasePage id="online-tablo" class="main" data-testid="OnlineBoard-main">
    <template #title>Онлайн табло для МО по ПЗ Сборки</template>
    <div class="header-block">
      <BoardFilters
        data-testid="OnlineBoard-boardFilters"
        tooltip-text-date="Начало работ"
        :type="OnlineBoardEnum.onlineBoard"
        :working-type="StockOrderType.metall"
        @unmount="unmountRefreshFilter"
        @unmount-open-order-filter="unmountOpenOrderFilter"
      />
    </div>
    <div
      class="content-block"
      :class="{ 'content-block-small': state.openOrderFilter }"
    >
      <OperationTableProductionMO
        :key="state.keyOperationTable"
        data-testid="OnlineBoard-operationTable"
        :items="state.getOnlineBoardItems"
        :page="state.page"
        :search-string="state.searchString"
        :total-remaining-time="state.totalRemainingTime"
        :total-time="state.totalTime"
        :total-time-per-item="state.totalTimePerItem"
        :type-operation-id="state.filters?.typeOperationId"
        @unmount-change-operations="unmountChangeOperations"
        @unmount-pagination="handlePaginate"
        @unmount-search="handleSearch"
      />
    </div>

    <div class="action-buttons" data-testid="OnlineBoard-btnControl">
      <YButton
        data-testid="OnlineBoard-PrintButton"
        size="small"
        @click="printPage"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="printer" width="16" />
        </template>
        Печать
      </YButton>
    </div>

    <Loader
      v-if="state.loader"
      class="no-print"
      data-testid="OnlineBoard-Loader"
    />
  </BasePage>
</template>

<script setup lang="ts">
import print from 'print-js';
import { v4 as uuidv4 } from 'uuid';
import { computed, nextTick, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { ModelOperation, StockOrderType } from '@pksep/zod-shared';
import { OnlineBoardEnum } from '@/utils/enums';
import { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import BoardFilters from '@/components/OnlineBoard/BoardFilters.vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import OperationTableProductionMO from '@/components/OnlineBoard/OperationTableProductionMO.vue';

const productionTaskStore = useProductionTaskStore();

const state = reactive<{
  page: number;
  searchString: string;
  filters: IFilterObject | null;
  keyOperationTable: string;
  getOnlineBoardItems: any;
  itemReadyToComplectationIds: number[];
  switchDefaulValue: string;
  historySearch: any;
  loader: boolean;
  openOrderFilter: boolean;
  totalTimePerItem: number;
  totalTime: number;
  totalRemainingTime: number;
}>({
  page: 0,
  searchString: '',
  filters: null,
  keyOperationTable: uuidv4(),
  getOnlineBoardItems: computed(
    () => productionTaskStore.getOnlineBoardProductionMOItems
  ),
  itemReadyToComplectationIds: [],
  historySearch: null,
  loader: true,
  openOrderFilter: false,
  switchDefaulValue: StockOrderType.metall,
  totalTimePerItem: 0,
  totalTime: 0,
  totalRemainingTime: 0
});
const unmountOpenOrderFilter = (open: boolean): void => {
  state.openOrderFilter = open;
};

const unmountRefreshFilter = async (filters?: IFilterObject) => {
  if (filters) {
    state.filters = filters;
    state.keyOperationTable = uuidv4();
    state.page = 0;
  }
  state.loader = true;
  state.historySearch = null;

  if (filters?.byOrder?.orderId) {
    state.historySearch = {
      byOrder: {
        orderId: (filters?.byOrder.orderId as any)?.length
          ? filters?.byOrder.orderId
          : [filters?.byOrder.orderId],
        customer: filters.byOrder.customer
      }
    };
  }

  const range = getTimeForRequest(state.filters.range);

  const parametrs = {
    page: state.page,
    typeOperationIds: state.filters.typeOperationIds,
    employeIds: state.filters.employeIds,
    range: range,
    searchString: state.searchString,
    byParents: state.filters.byParents,
    productionIds: undefined,
    byOrder: state.filters.byOrder,
    childrenByProductionTaskIds:
      state.filters.childrenByProductionTaskIds || [],
    userByProductioinTask: state.filters.userByProductioinTask
  };

  const res =
    await productionTaskStore.fetchOnlineBoardProductionMOItems(parametrs);

  if (res) {
    state.itemReadyToComplectationIds = res.complect;
    state.totalTimePerItem = res.time?.totalTimePerItem;
    state.totalTime = res.time?.totalTime;
    state.totalRemainingTime = res.time?.totalRemainingTime;
  }

  state.loader = false;
};

const unmountChangeOperations = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  productionTaskStore.updateOnlineBoardItemOperation(newOperations, taskId);
};

const handleSearch = (q: string) => {
  state.searchString = q.trim();
  state.page = 0;
  unmountRefreshFilter();
};

const handlePaginate = (page: number) => {
  state.page = page;
  unmountRefreshFilter();
};

const printPage = () => {
  state.loader = true;

  nextTick(() => {
    print({
      printable: 'online-tablo',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Онлайн табло по для МО по ПЗ Сборки',
      ignoreElements: [
        'checbox_th',
        'search_th',
        'btn-container',
        'result-row'
      ],
      style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.6;
        }
        .no-print{
          display: none !important;
        }

        .filter > div {
        flex-wrap: nowrap !important;
        }

      }
    `
    });

    state.loader = false;
  });
};
</script>

<style scoped>
.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 98px;

  @media screen and (width <= 1500px) {
    max-height: 150px;
  }

  @media screen and (width <= 1080px) {
    max-height: 200px;
  }
}

.header-block > div:first-child {
  flex: 1;
  margin-right: 10px;
}

.content-block {
  background-color: var(--white);
  padding: 15px;
  border-radius: 5px;
  /*height: calc(100vh - 340px);*/

  &.content-block-small {
    margin-left: 390px;
    width: calc(100% - 390px);
  }
}

.action-buttons {
  display: flex;
  justify-content: end;
  margin-top: 15px;
}
</style>
