<template>
  <BasePage class="metalloworking" data-testid="Metalloworking">
    <template #title> Металлообработка </template>

    <template #default>
      <div class="metalloworking__content" data-testid="Metalloworking-Content">
        <div
          class="metalloworking__row"
          data-testid="Metalloworking-Content-RowDetal"
        >
          <YButton
            class="metalloworking__button"
            data-testid="Metalloworking-Content-RowDetal-ButtonDetalByOperation"
            size="small"
            type="outline"
            @click="handleClickDetalByOperation"
          >
            Детали по операциям
          </YButton>
        </div>

        <div
          class="metalloworking__with-filters"
          data-testid="Metalloworking-Content-WithFilters"
        >
          <OrderFilter
            class="metalloworking__order"
            data-testid="Metalloworking-Content-WithFilters-OrderFilter"
            :subtype-entity="[IzdType.detal]"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div
            class="metalloworking__filters"
            data-testid="Metalloworking-Content-WithFilters-Filters"
          >
            <ParentFilter
              class="metalloworking__objects"
              data-testid="Metalloworking-Content-WithFilters-Filters-ParentFilter"
              multiple
              @unmount-select="unmountChangePrantData"
            />

            <YBaseFilter
              v-model="stateMetalloworkinTable.usersId"
              class="metalloworking__executor"
              data-testid="Metalloworking-Content-WithFilters-Filters-ExecutorFilter"
              default-option="Все"
              title="Исполнитель:"
              is-posible-to-clear
              is-search
              is-show-mini-options
              :is-opened="state.isShowExecuter"
              :options="stateMetalloworkinTable.usersOptions"
              @click="unmountClickExecuterFilter"
            />
          </div>

          <div
            class="metalloworking__table-wrapper"
            data-testid="Metalloworking-Content-WithFilters-Table"
          >
            <MetalloworkingTable
              class="metalloworking__table"
              data-testid="Metalloworking-Content-WithFilters-Table-Table"
              :items="stateMetalloworkinTable.items"
              :selected-columns="stateMetalloworkinTable.selectColumns"
              @unmount-scroll="unmountScroll"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectMetalloworking"
              @unmount-update="unmountUpdateByDetalId"
            />
          </div>

          <ShiftTransition>
            <ExportTable
              v-if="isOpenSelectTablePrint"
              class="metalloworking__select-print"
              data-testid="Metalloworking-Content-WithFilters-Table-SelectTablePrint"
              translationPrefix="metalloworkingTable"
              :columns="stateMetalloworkinTable.optionsSelectColumn"
              :elements="stateMetalloworkinTable.items"
              @unmount-cancel="unmountCloseSelectTablePrint"
              @unmount-print="handlePrint"
              @unmount-select="unmountSelectColumn"
            />
          </ShiftTransition>

          <div
            class="metalloworking__buttons"
            data-testid="Metalloworking-Content-WithFilters-Buttons"
          >
            <YTooltip
              class="metalloworking__tooltip"
              data-testid="Metalloworking-Content-WithFilters-Buttons-Tooltip"
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="isOpenSelectTablePrint"
            >
              <YButton
                class="metalloworking__button"
                data-testid="Metalloworking-Content-WithFilters-Buttons-ColumnButton"
                size="small"
                :disabled="isOpenSelectTablePrint"
                @click="handleOpenSelectTablePrint"
              >
                <template #left-icon>
                  <YIcon
                    class="metalloworking__icon"
                    data-testid="Metalloworking-Content-WithFilters-Buttons-ColumnButton-Icon"
                    height="16"
                    name="printer"
                    width="16"
                  />
                </template>

                <template #default> Столбцы для печати </template>
              </YButton>
            </YTooltip>

            <YButton
              class="metalloworking__button"
              data-testid="Metalloworking-Content-WithFilters-Buttons-PrintButton"
              size="small"
              disabled
            >
              Экспорт в EXCEL
            </YButton>

            <YButton
              class="metalloworking__button"
              data-testid="Metalloworking-Content-WithFilters-Buttons-ArchiveButton"
              size="small"
              :disabled="!isCanToArchive"
              @click="handleClickArchive"
            >
              <template #left-icon>
                <YIcon
                  class="metalloworking__icon"
                  data-testid="Metalloworking-Content-WithFilters-Buttons-ArchiveButton-Icon"
                  height="16"
                  name="archive"
                  width="16"
                />
              </template>

              <template #default> Архив </template>
            </YButton>
          </div>
        </div>
      </div>

      <ModalUsersList
        v-if="state.isShowExecuter"
        get-one
        :data-testid="`Metalloworking-PrintControls-ModalUsersList`"
        :open-modal="state.isShowExecuter"
        :users-list="responsibleUserId"
        @close="state.isShowExecuter = false"
        @unmount="unmountSelectExecuters"
      />

      <ModalWorkingsOperations
        :data-testid="`Metalloworking-PrintControls-ModalWorkingsOperations`"
        :is-type="ProductionOperationType.metalworking"
        :open="state.isShowDetalByOperation"
        @unmount-close="state.isShowDetalByOperation = false"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountCloseModal"
        @unmount-confirm="handleArchive(state.selectedMetalloworkingIds)"
      >
        <template #title> Архивировать </template>

        <template #default>
          Вы уверены что хотите перенести в архив выбранные заказы склада?
        </template>
      </ModalConfirm>

      <Loader
        v-if="state.loader"
        data-testid="Metalloworking-PrintControls-Loader"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import {
  IzdType,
  ModelUser,
  OrderTypeEnum,
  ProductionOperationType
} from '@pksep/zod-shared';
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations.vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';
import useMetalloworkinTable from '@/components/Metalloworking/extensions/use-metalloworking-table';
import { TCroppedUser } from '@/stores/interfaces/users';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import MetalloworkingTable from '@/components/Metalloworking/MetalloworkingTable.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { showMessage } from '@/utils';

const authStore = useAuthStore();

const {
  handleOpenSelectTablePrint,
  isOpenSelectTablePrint,
  state: stateMetalloworkinTable,
  unmountCloseSelectTablePrint,
  unmountSelectColumn,
  unmountSearch,
  unmountUpdateByDetalId,
  unmountChangePrantData,
  unmountArchive,
  callPagination: unmountScroll,
  clearPagination,
  fetchOrderPagination,
  handlePrint
} = useMetalloworkinTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    },
    archive: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const hasAcess = computed(() =>
  authStore.hasRoleAccess('metalloworking', 'changeEverything')
);

const responsibleUserId = computed(() =>
  stateMetalloworkinTable.usersId.map(id => Number(id))
);

const isCanToArchive = computed(
  () => hasAcess.value && state.selectedMetalloworkingIds.length > 0
);

const state = reactive<{
  isShowExecuter: boolean;
  isShowDetalByOperation: boolean;
  isShowConfirm: boolean;
  selectExecuter: ModelUser | null;
  selectedMetalloworkingIds: number[];
  loader: boolean;
  keyModal: number;
}>({
  isShowExecuter: false,
  isShowDetalByOperation: false,
  isShowConfirm: false,
  selectExecuter: null,
  selectedMetalloworkingIds: [],
  loader: false,
  keyModal: 0
});
const unmountCloseModal = (): void => {
  state.isShowExecuter = false;
  state.isShowDetalByOperation = false;
  state.isShowConfirm = false;
};

const unmountSelectMetalloworking = (ids: number[]): void => {
  state.selectedMetalloworkingIds = ids;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateMetalloworkinTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateMetalloworkinTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateMetalloworkinTable.stockIds = ids;
      break;
  }
};

// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateMetalloworkinTable.typeEntity = type;
};
const unmountClickExecuterFilter = (): void => {
  state.isShowExecuter = true;
};

const unmountSelectExecuters = (value: TCroppedUser): void => {
  stateMetalloworkinTable.usersOptions = [
    {
      hint: value.initial,
      key: String(value.id),
      value: value.login
    }
  ];

  stateMetalloworkinTable.usersId = stateMetalloworkinTable.usersOptions.map(
    user => user.key
  );
};

const handleClickDetalByOperation = (): void => {
  state.isShowDetalByOperation = true;
};

const handleArchive = async (ids: number[]): Promise<void> => {
  try {
    await unmountArchive(ids);
    state.selectedMetalloworkingIds = [];
  } catch (error) {
    showMessage('', 'Не удалось переместить в архив', 'e');
  }
};

const handleClickArchive = (): void => {
  state.isShowConfirm = true;
};

onMounted(async () => {
  clearPagination();
  await fetchOrderPagination();
});

onBeforeUnmount(async () => {
  clearPagination();
});
</script>
<style scoped>
.metalloworking__main,
.metalloworking__content {
  display: grid;
  align-content: start;
}

.metalloworking__main {
  gap: 15px;
}

.metalloworking__content {
  gap: 10px;
}

.metalloworking__with-filters {
  --order-filter-width: 383px;
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: var(--order-filter-width) minmax(200px, auto) auto;
  /* grid-template-rows: 44px auto auto; */
  grid-template-areas:
    'order filter filter'
    'table table table'
    'footer footer footer';
}

.metalloworking__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter filter'
    'order table table'
    'order footer footer';
}

.metalloworking__with-filters:has(.metalloworking__select-print) {
  grid-template-areas:
    'order filter select'
    'table table select'
    'footer footer select';
}

.metalloworking__with-filters:has(
    .metalloworking__select-print
  ).metalloworking__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter select'
    'order table select'
    'order footer select';
}

.metalloworking__select-print {
  grid-area: select;
  --export-table-offset: 411px;
  max-width: 312px;
}

.metalloworking__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  gap: 10px;
}

.metalloworking__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
  padding: 9px 0;
  width: var(--order-filter-width, 380px);
}

.metalloworking__objects {
  --width: 400px;
  width: var(--width);
}

.metalloworking__type {
}

.metalloworking__executor {
  --width: 200px;
  --filter-padding: 10.5px 10px;
}

.metalloworking__executor :deep(.filter__options) {
  display: none;
}

.metalloworking__table-wrapper {
  width: 100%;
  grid-area: table;
  overflow: auto;
  height: calc(100vh - 330px);
  padding: 10px;
  background-color: var(--white);
  border-radius: 10px;
  scrollbar-width: none;
}

.metalloworking__table-wrapper::-webkit-scrollbar {
  display: none;
}

.metalloworking__table {
  max-height: calc(100vh - 360px);
}

.metalloworking__buttons {
  grid-area: footer;
  display: flex;
  justify-self: end;
  gap: 10px;
}
</style>
