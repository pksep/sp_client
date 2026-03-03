<template>
  <BasePage id="online-tablo" data-testid="OnlineBoardProduction-main">
    <template #title>Онлайн табло по ПЗ</template>

    <div>
      <div class="header-block">
        <BoardFilters
          data-testid="OnlineBoard-boardFilters"
          :tooltip-text-date="
            state.workingType === StockOrderType.ass
              ? 'Начало работ'
              : 'Требуемое время готовности'
          "
          :type="OnlineBoardEnum.onlineBoardProduction"
          :working-type="state.workingType"
          @unmount="unmountRefreshFilter"
          @unmount-open-order-filter="unmountOpenOrderFilter"
        />
      </div>
      <div
        class="content-block"
        :class="{ 'content-block-small': state.openOrderFilter }"
      >
        <YSwitch
          class="switch"
          :default-value="state.defaultWorkingLabel"
          :items="types"
          @change="filterTypeWorkers"
        />
        <OperationTableProduction
          :key="state.keyOperationTable"
          data-testid="OnlineBoard-operationTable"
          :items="getOnlineBoardItems"
          :page="state.page"
          :search-string="state.searchString"
          :total-remaining-time="state.totalRemainingTime"
          :total-time="state.totalTime"
          :total-time-per-item="state.totalTimePerItem"
          :type-operation-ids="state.filters?.typeOperationIds"
          :working-type="state.workingType"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-dbclick="dbClickRows"
          @unmount-pagination="handlePaginate"
          @unmount-search="handleSearch"
        />
      </div>

      <div class="action-buttons no-print" data-testid="OnlineBoard-btnControl">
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
    </div>
  </BasePage>

  <Loader v-if="state.loader" data-testid="OnlineBoard-Loader" />

  <ModalOneProductionTaskNew
    :id="state.selectProductionTaskId"
    :open="state.isShowProductionModal"
    @unmount-close="unmountCloseModal"
  />
</template>

<script setup lang="ts">
import print from 'print-js';
import { v4 as uuidv4 } from 'uuid';
import { computed, nextTick, onMounted, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { ModelOperation, StockOrderType } from '@pksep/zod-shared';
import OperationTableProduction from '@/components/OnlineBoard/OperationTableProduction.vue';
import { showMessage } from '@/utils';
import { OnlineBoardEnum } from '@/utils/enums';
import { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';
import BoardFilters from '@/components/OnlineBoard/BoardFilters.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useRoute } from 'vue-router';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { getTimeForRequest } from '@/utils/date/default-date';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';

const { types, handleSwitch } = useSwitch([
  {
    label: 'Металлобработка',
    value: StockOrderType.metall
  },
  {
    label: 'Сборка',
    value: StockOrderType.ass
  }
]);

const productionTaskStore = useProductionTaskStore();
const route = useRoute();
const state = reactive({
  page: 0,
  searchString: '',
  keyOperationTable: uuidv4(),
  workingType:
    (route.query.orderType as StockOrderType) || StockOrderType.metall,
  defaultWorkingLabel: 'Металлообработка',
  historySearch: null,
  itemReadyToComplectationIds: [],
  loader: true,
  selectProductionTaskId: null,
  isShowProductionModal: false,
  filters: null,
  openOrderFilter: false,
  totalTime: 0,
  totalTimePerItem: 0,
  totalRemainingTime: 0
});

const getOnlineBoardItems = computed(() => {
  const tableData = [];

  productionTaskStore.getOnlineBoardProductionItems.forEach((item, inx) => {
    tableData.push({
      productionCount: item.production.length || 1,
      dueData: item.due_data,
      id: item.id,
      number: inx + 1
    });
    item.production
      .sort((a, b) => a.idx - b.idx)
      .forEach(prod => {
        tableData.push({
          ...prod,
          calculateNeedsTime: item.calculateNeedsTime,
          calculatedCreateTime: item.calculatedCreateTime,
          workingType: item.working_type,
          isHasMaterial: item.isHasMaterial,
          isHasIncorrectDate: item.isHasIncorrectDate,
          productionTaskId: item.id
        });
      });
  });

  return tableData;
});

const unmountChangeOperations = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  productionTaskStore.updateOnlineBoardProductionItemOpeartion(
    newOperations,
    taskId
  );
};

const unmountCloseModal = (): void => {
  state.isShowProductionModal = false;
};

const dbClickRows = (item: any): void => {
  const { id: _id } = item;
  if (!_id) return showMessage('', 'Произошла ошибка', 'w');
  state.selectProductionTaskId = _id;
  state.isShowProductionModal = true;
};

const unmountRefreshFilter = async (filters?: IFilterObject) => {
  if (filters) {
    state.filters = filters;
    state.keyOperationTable = uuidv4();
    state.page = 0;
  }

  state.loader = true;
  state.historySearch = null;
  let range;

  if (state.filters.range?.start || state.filters.range?.end) {
    range = getTimeForRequest(state.filters.range);
  } else {
    range = {
      start: null,
      end: null
    };
  }

  const parametrs = {
    page: state.page,
    workingType: state.workingType,
    typeOperationIds: state.filters.typeOperationIds,
    employeIds: state.filters.employeIds,
    range: range,
    searchStr: state.searchString,
    productionIds: undefined,
    byParents: state.filters.byParents,
    byOrder: state.filters.byOrder,
    childrenByProductionTaskIds:
      state.filters.childrenByProductionTaskIds || [],
    userByProductioinTask: filters?.userByProductioinTask
  };

  if (filters?.byOrder?.orderId) {
    state.historySearch = {
      byOrder: {
        orderId: (filters?.byOrder.orderId as any)?.length
          ? filters?.byOrder.orderId
          : [filters?.byOrder.orderId]
      }
    };
  }

  if (state.workingType === StockOrderType.ass) {
    if (state.filters.isReadnessToComplectation) {
      if (!state.itemReadyToComplectationIds.length) {
        productionTaskStore.clearOnlineBoardProductionItems();
        state.loader = false;
        return;
      } else {
        parametrs.productionIds = state.itemReadyToComplectationIds;
      }
    }
  }

  const res =
    await productionTaskStore.fetchOnlineBoardProductionItems(parametrs);

  if (res) {
    if (!state.page) {
      state.itemReadyToComplectationIds = res.complect;
    }
    if (res.resultTime) {
      state.totalTime = res.resultTime.totalTime;
      state.totalTimePerItem = res.resultTime.totalTimePerItem;
      state.totalRemainingTime = res.resultTime.totalRemainingTime;
    }
  }

  state.loader = false;
};

const unmountOpenOrderFilter = (open: boolean): void => {
  state.openOrderFilter = open;
};

const printPage = () => {
  state.loader = true;

  nextTick(() => {
    print({
      printable: 'online-tablo',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Онлайн табло',
      ignoreElements: [
        'checbox_th',
        'search_th',
        'btn-container',
        'result-row'
      ],
      font_size: '10pt',
      maxWidth: '100%',
      style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.7;
        }
        .no-print{
          display: none !important;
        }
      }
    `
    });

    state.loader = false;
  });
};

const handleSearch = (q: string) => {
  state.keyOperationTable = uuidv4();
  state.searchString = q.trim();
  state.page = 0;
  unmountRefreshFilter();
};

const handlePaginate = (page: number) => {
  state.page = page;
  unmountRefreshFilter();
};

const filterTypeWorkers = async (choosed: ISwitchEmitItem<StockOrderType>) => {
  state.workingType = handleSwitch(choosed);
  state.keyOperationTable = uuidv4();
  state.page = 0;
  await unmountRefreshFilter();
};

onMounted(() => {
  state.defaultWorkingLabel =
    route.query.orderType === StockOrderType.ass
      ? 'Сборка'
      : 'Металлообработка';
});
</script>

<style scoped>
.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 100px;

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
  height: calc(100vh - 340px);

  &.content-block-small {
    margin-left: 390px;
    width: calc(100% - 390px);
  }
}

.switch {
  width: fit-content !important;
  background-color: var(--background-light-color) !important;
  margin-bottom: 10px !important;
}

.action-buttons {
  display: flex;
  justify-content: end;
  margin-top: 15px;
}
</style>
