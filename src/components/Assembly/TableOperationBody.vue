<template>
  <section
    id="assemble-operation"
    class="assembly-operation"
    :data-testid="props.dataTestid"
  >
    <div
      class="order-filter__with-filters"
      :data-testid="`${props.dataTestid}-WithFilters`"
    >
      <OrderFilter
        class="order-filter"
        data-testid="DeficitCbed-Filters-OrderFilter"
        :subtype-entity="[IzdType.cbed, IzdType.product]"
        @unmount-select="orderFiltering"
        @unmount-type="typeOrderFiltering"
      />

      <div
        class="order-filter-wrapper__filters"
        :data-testid="`${props.dataTestid}-Filters`"
      >
        <ParentFilter
          is-one
          multiple
          :data-testid="`${props.dataTestid}-ParentFilter`"
          :is-show-detal="false"
          @unmount-select="unmountParentFilter"
        />

        <YFilterTag
          data-testid="DeficitCbed-Filters-Status"
          title="Статус: "
          :multiply="false"
          :options="state.statusOperation"
          :selected-values="[state.selectStatusOperation]"
          @change="handleFilterTag"
        />
      </div>

      <div class="order-filter__section">
        <TableOperation
          class="order-filter__table"
          data-testid="TableOperationBody-TableOperation-TableOperation"
          is-assembly
          :selected="state.checkColumns"
          :table-body="state.assemblyOperationBodyItems"
          :table-header="operationTableHead"
          @unmount-pagination="callPagination"
          @unmount-search="handleSearch"
        />
      </div>

      <div class="assembly-operation__buttons no-print">
        <YTooltip
          hint="Сначала закончите настройку столбцов"
          position="top-center"
          :is-can-show="state.openPrint"
        >
          <YButton
            class="assembly__button"
            data-testid="TableOperationBody-Button-SelectTableColumns"
            size="small"
            :disabled="state.openPrint"
            @click="handlePrint"
          >
            <YIcon height="16" name="printer" width="16" />
            Столбцы для печати
          </YButton>
        </YTooltip>

        <YButton
          data-testid="TableOperationBody-Button-ExportToExcel"
          size="small"
          disabled
          @click="uploadToExcel"
        >
          Экспорт в EXCEL
        </YButton>

        <YButton
          data-testid="TableOperationBody-Button-ShapeBid"
          size="small"
          disabled
          @click="shapeBid"
        >
          Сформировать заявку
        </YButton>
      </div>
    </div>

    <ShiftTransition>
      <ExportTable
        v-if="state.openPrint"
        class="assembly__print-choose no-print"
        translation-prefix="tableOperation"
        :columns="assemblyOperationHeader"
        :data-testid="`${props.dataTestid}`"
        @unmount-cancel="state.openPrint = false"
        @unmount-print="unmountPrint"
        @unmount-select="unmountChooseColumns"
      />
    </ShiftTransition>
  </section>

  <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
</template>

<script setup lang="ts">
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { showMessage } from '@/utils/';
import { onBeforeMount, reactive, computed, onUnmounted, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { useOperationTable } from './extenstions/use-operation-table';
import { useRouter } from 'vue-router';

import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useUsersStore } from '@/stores/users';
import { useStockOrderStore } from '@/stores/stock-order';
import { useShipmentStore } from '@/stores/shipments';

import TableOperation from '@/components/Assembly/TableOperation.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import printJS from 'print-js';

import {
  AssembleStatus,
  EntityTypes,
  IFiltersByByOrder,
  IzdType
} from '@pksep/zod-shared';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import type { ITableOperationBodyProps } from '@/components/Assembly/interfaces/interfaces';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';

const { assemblyTableOperationBodyItem, operationTableHead } =
  useOperationTable();

const shipmentStore = useShipmentStore();
const stockStore = useStockOrderStore();
const usersStore = useUsersStore();
const router = useRouter();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();
const assembleStore = useAssembleStore();

const props = withDefaults(defineProps<ITableOperationBodyProps>(), {});

const state = reactive({
  loader: true,

  currentPage: 0,
  isScrolling: false,

  filteringType: OrderTypeEnum.buyer,
  shipmentIds: null,
  stockIds: null,
  cbedIds: [],
  productIds: [],

  statusOperation: [
    {
      label: AssembleStatus.calculating,
      value: AssembleStatus.calculating,
      type: 'orange'
    },
    {
      label: AssembleStatus.processing,
      value: AssembleStatus.processing,
      type: 'blue'
    }
  ],
  selectStatusOperation: AssembleStatus.all,
  byParents: {
    productIds: [],
    cbedIds: [],
    detalIds: []
  },

  searchString: '',
  openPrint: false,
  checkColumns: new Set() as Set<string | number>,

  assembly_set: null,

  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  getAssembles: computed(() => assembleStore.getAssembles),
  getUsers: computed(() => usersStore.getUsers),
  getUsersForMultiselect: computed(() =>
    usersStore.getUsers.map(user => user.login)
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  ),
  selectedUsers: [],
  assemblyOperationBodyItems: [],
  isShowShipments: false
});

const assemblyOperationHeader = operationTableHead.header
  .filter(item => !item.label.startsWith('popover'))
  .map(item => ({
    field: item.label,
    label: item.label
  }));

watch([() => state.selectStatusOperation, () => state.byParents], async () => {
  clearPaginationData();
  await updateAssembleTypeOperation();
});

const handlePrint = (): void => {
  state.openPrint = true;
};

const unmountPrint = (): void => {
  // Получаем все исппользуемые стили
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  printJS({
    printable: 'assemble-operation',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',

    style: `
      ${styles}

      @page {
          size: A4 landscape !important;
          margin: 10mm
        }

      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.65;
        }
        
        body .link {
          color: black !important;
          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }
      }
    `
  });
};

const updateAssembleTypeOperation = async (): Promise<void> => {
  state.loader = true;
  let orderIds = [];

  if (state.filteringType === OrderTypeEnum.buyer) {
    orderIds = state.shipmentIds;
  } else {
    orderIds = state.stockIds;
  }

  let byOrder: IFiltersByByOrder | undefined;
  if (orderIds && orderIds.length) {
    byOrder = {
      orderId: orderIds,
      customer: state.filteringType
    };
  }

  await assembleStore.fetchAllAssembleTypeOperationPagination({
    page: state.currentPage,
    byParents: state.byParents,
    byOrder,
    searchString: state.searchString,
    operationId: Number(props.operationId),
    status: state.selectStatusOperation
  });

  state.assemblyOperationBodyItems = updateAssemblyItems();

  state.loader = false;
};

const unmountChooseColumns = (columns: Set<string | number>): void => {
  state.checkColumns = columns;
};

const handleFilterTag = (value: AssembleStatus[]): void => {
  if (value.length === 0) {
    state.selectStatusOperation = AssembleStatus.all;
    return;
  }
  state.selectStatusOperation = value[0];
};

const handleSearch = async (str: string): Promise<void> => {
  state.searchString = str;
  clearPaginationData();
  await updateAssembleTypeOperation();
};

const unmountParentFilter = (
  value: IParentItems | IParentItems[] | null
): void => {
  state.byParents = {
    cbedIds: [],
    detalIds: [],
    productIds: []
  };

  if (!value) return;

  const addToFilter = (value: IParentItems): void => {
    switch (value.type) {
      case EntityTypes.cbed:
        state.byParents.cbedIds.push(value.id);
        break;

      case EntityTypes.product:
        state.byParents.productIds.push(value.id);
        break;

      case EntityTypes.detal:
        state.byParents.detalIds.push(value.id);
        break;

      default:
        break;
    }
  };

  if (Array.isArray(value)) {
    for (const item of value) {
      addToFilter(item);
    }
  } else {
    addToFilter(value);
  }
};

const orderFiltering = async (ids: number[]): Promise<void> => {
  state.shipmentIds = null;
  state.cbedIds = [];
  state.productIds = [];
  if (state.filteringType === OrderTypeEnum.buyer) {
    state.shipmentIds = ids;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    state.stockIds = ids;
  }

  state.loader = true;
  for (const id of ids) {
    const entity = await getShipments(id);
    state.cbedIds = [...state.cbedIds, ...entity.cbed];
    state.productIds = [...state.productIds, ...entity.product];
  }
  clearPaginationData();
  await updateAssembleTypeOperation();
  state.loader = false;
};

const getShipments = async (shipmentsId: number) => {
  const entityIds = {
    cbed: [],
    product: []
  };

  if (state.filteringType === OrderTypeEnum.buyer) {
    state.loader = true;
    const res = await shipmentStore.fetchAllIzdToShipments(shipmentsId);
    state.loader = false;

    const cbedIds =
      res.cbeds?.map((cbed: any) => cbed?.id).filter(Boolean) || [];
    const productIds = res.product ? [res.product.id] : [];

    entityIds.cbed = cbedIds;
    entityIds.product = productIds;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    stockStore.getStockOrders
      .filter(stock => shipmentsId === stock.id)
      .flatMap(stock =>
        stock.items
          .map(item => {
            const cbedId = item.cbed_id !== null ? item.cbed_id : undefined;
            const productId =
              item.product_id !== null ? item.product_id : undefined;
            return { cbedId, productId };
          })
          .filter(Boolean)
          .map(item => {
            if (item.cbedId) entityIds.cbed.push(item.cbedId);
            if (item.productId) entityIds.product.push(item.productId);
          })
      );
  }
  return entityIds;
};

const updateAssemblyItems = (): any => {
  const existingIds = {
    cbedIds: new Set(),
    productIds: new Set()
  };

  if (state.currentPage !== 0) {
    for (const item of state.assemblyOperationBodyItems) {
      if (item.type === EntityTypes.cbed) {
        existingIds.cbedIds.add(item.entityId);
      } else if (item.type === EntityTypes.product) {
        existingIds.productIds.add(item.entityId);
      }
    }
  }

  const newItems = [];
  for (const assembly of state.getAssembles) {
    const newItem = assemblyTableOperationBodyItem(assembly, state.getUsers);

    if (
      !existingIds.cbedIds.has(newItem.entityId) &&
      newItem.type === EntityTypes.cbed
    ) {
      newItems.push(newItem);
    }

    if (
      !existingIds.productIds.has(newItem.entityId) &&
      newItem.type === EntityTypes.product
    ) {
      newItems.push(newItem);
    }
  }

  const updatedList =
    state.currentPage === 0
      ? newItems
      : state.assemblyOperationBodyItems.concat(newItems);

  for (let i = 0; i < updatedList.length; i++) {
    updatedList[i].number = i + 1;
  }

  return updatedList;
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

// Формируем заявку в архиве
const shapeBid = async (): Promise<void> => {
  const data = state.getAssembles.map(el => {
    return {
      name: el?.entity?.name || null,
      id: el?.entity?.id || null,
      kilvo: el.kolvo_shipments || 0
    };
  });

  showMessage('', 'Обработка началась, дождитесь результата...', '');

  const res = await metalWorkingStore.fetchMetalloworkShapeBid(data);
  if (!res || !res.pathZip)
    return showMessage('', 'Не удалось сформировать заявку', 'w');
  showMessage('', 'Заявка сформирована. Дождитесь загрузки.', 's');
  window.open(`${PATH_TO_FILE_CDN}/${res.pathZip}`, '_blank');
};

const uploadToExcel = async (): Promise<void> => {
  const XLSX = await import('xlsx');
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('tablebody');
  const formatName = `Операция "${props.operationName}" от ${dt}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!cols'] = wscols;
  sheet['!cols'][5] = { hidden: true };
  sheet['!cols'][10] = { hidden: true };
  sheet['!cols'][16] = { hidden: true };
  sheet['!cols'][17] = { hidden: true };
  sheet['!cols'][18] = { hidden: true };

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };
  const wbout = XLSX.write(workbook, wopts as any);
  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filteringType = filter;
};

const clearPaginationData = () => {
  assembleStore.clearAssemble();
  state.currentPage = 0;
  state.assemblyOperationBodyItems = [];
};

const paginationFetch = async () => {
  state.currentPage += 1;
  await updateAssembleTypeOperation();
};

onBeforeMount(async () => {
  if (!props.operationId) return router.back();
  await usersStore.getAllUsers({
    light: true,
    checkedCache: false,
    includeRole: false
  });
  await updateAssembleTypeOperation();
});

onUnmounted(async () => {
  assembleStore.clearAssemble();
});
</script>

<style scoped>
@import '@/assets/style/order-filters.css';

.assembly-operation {
  display: grid;
  gap: 10px;
  margin-top: 0px;
  align-items: start;
}

.assembly-operation__buttons {
  grid-column: footer;
  justify-self: end;
  display: flex;
  justify-content: start;
  gap: 10px;
}

.order-filter__section {
  --height: calc(100vh - 275px);
  padding: 10px;
  height: var(--height);
  scrollbar-width: none;
}

:deep(.assembly-table-operation) {
  max-height: calc(var(--height) - 30px);
  min-height: 228px;
}

.assembly-operation:has(aside.export-table.assembly__print-choose) {
  grid-template-columns: auto 312px;
  --export-table-offset: 360px;
  overflow-x: hidden;
}
</style>
