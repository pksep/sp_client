<template>
  <BasePage
    id="movement-object"
    class="movement-object"
    data-testid="MovementObject"
  >
    <template #title>
      {{ $tt('views.movement.title') }}
    </template>

    <template #default>
      <div class="movement-object__content">
        <div class="movement-object__filters">
          <ParentFilter
            data-testid="MovementObject-ParentFilter"
            multiple
            @unmount-select="unmountParentFilter"
          />

          <YCalendar
            class="movement-object__calendar"
            data-testid="MovementObject-MovementObject-DatePicterRange"
            is-range
            :range
            @change="handleChange"
          />
        </div>

        <section class="movement-object__section">
          <YTableNew
            class="movement-object__table"
            data-testid="MovementObject-MovementObject-Table"
            @unmount-scroll="callPagination"
          >
            <template #head>
              <YHeadTableRowNew
                class="movement-object__table-row"
                data-testid="MovementObject-MovementObject-TableHeaderRow"
              >
                <YTableTh
                  class="movement-object-table__th-number"
                  data-testid="MovementObject-MovementObject-TableHeaderNumber"
                >
                  №
                </YTableTh>

                <YTableTh
                  class="movement-object-table__th_date"
                  :data-testid="`DeficitCbed-TableHeader-Date`"
                >
                  Дата и время создания
                </YTableTh>

                <YTableTh
                  class="movement-object-table__th_name"
                  :data-testid="`DeficitCbed-TableHeader-Name`"
                >
                  Наименование
                </YTableTh>

                <YTableTh
                  class="movement-object-table__th_type"
                  :data-testid="`DeficitCbed-TableHeader-Type`"
                >
                  Тип
                </YTableTh>

                <YTableTh
                  class="movement-object-table__th_start-remaining"
                  :data-testid="`DeficitCbed-TableHeader-StartRemaining`"
                >
                  Начальный остаток
                </YTableTh>

                <YTableTh
                  class="movement-object-table__th_income"
                  :data-testid="`DeficitCbed-TableHeader-Income`"
                >
                  Приход/Расход
                </YTableTh>

                <YTableTh
                  class="movement-object-table__th_end-remaining"
                  :data-testid="`DeficitCbed-TableHeader-EndRemaining`"
                >
                  Конечный остаток
                </YTableTh>

                <YTableTh
                  class="movement-object-table__th_base"
                  :data-testid="`DeficitCbed-TableHeader-Base`"
                >
                  Основание
                </YTableTh>
              </YHeadTableRowNew>
            </template>

            <template #body>
              <YTableRowNew
                v-for="(hist, inx) of state.movementObjectsHistory"
                :key="hist.id"
                :data-testid="`MovementObject-MovementObject-TableRow-${hist.id}`"
              >
                <YTableTd
                  class="center"
                  :data-testid="`MovementObject-MovementObject-TableCell-Number${hist.id}`"
                >
                  {{ inx + 1 }}
                </YTableTd>

                <!-- Дата и время создания -->
                <YTableTd
                  :data-testid="`MovementObject-MovementObject-TableCell-CreationDate${hist.id}`"
                >
                  {{ getLocalDateAndTime(hist.createdAt) }}
                </YTableTd>

                <!-- Наименование -->
                <YTableTd
                  class="link"
                  :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                  @click="handleClickOnName(hist)"
                >
                  {{
                    hist?.product?.name || hist?.cbed?.name || hist?.detal?.name
                  }}
                </YTableTd>

                <!-- Тип -->
                <YTableTd
                  :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                >
                  <div class="movement-object__wrapper">
                    <YBadges
                      class="movement-object__badges"
                      type="contrast-blue"
                      :text="assigneType[hist.type]"
                    />
                  </div>
                </YTableTd>

                <!-- Начальный остаток -->
                <YTableTd
                  class="center"
                  :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                >
                  {{ hist.remindsBefore }}
                </YTableTd>

                <!-- Приход / Расход -->
                <YTableTd
                  class="center"
                  :data-testid="`MovementObject-MovementObject-TableCell-Incoming${hist.id}`"
                  @click="openComing(hist.waybill_id)"
                >
                  <template v-if="hist.coming && hist.coming > 0">
                    <span
                      :class="[
                        `movement-object__table__td-coming`,
                        {
                          'text-underline': hist.waybill_id
                        }
                      ]"
                    >
                      {{ hist.coming }}
                      <YIcon height="16" name="arrow-up" width="16" />
                    </span>
                  </template>

                  <span
                    v-else-if="hist.consumption && hist.consumption > 0"
                    class="movement-object__table__td-consumption"
                  >
                    {{ hist.consumption }}
                    <YIcon height="16" name="arrow-down" width="16" />
                  </span>

                  <template v-else> 0 </template>
                </YTableTd>

                <!-- Конечный остаток -->
                <YTableTd
                  class="movement-object__table__td-outgoing center"
                  :data-testid="`MovementObject-MovementObject-TableCell-Balance${hist.id}`"
                >
                  {{ hist.remainder || 0 }}
                </YTableTd>

                <!-- Основание -->
                <template v-if="hist.sh_complit_id">
                  <YTableTd
                    class="link"
                    :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                    @click="handleClickShComplit(hist.sh_complit_id)"
                  >
                    {{ hist.base }}
                  </YTableTd>
                </template>

                <template v-else-if="hist.waybill_id">
                  <YTableTd
                    class="link"
                    :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                    @click="openComing(hist.waybill_id)"
                  >
                    {{ hist.base }}
                  </YTableTd>
                </template>

                <template v-else-if="hist.revision_id && hist.cbed_id">
                  <YTableTd
                    class="link"
                    :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                    @click="handleClickRevision(hist.cbed_id, hist.type)"
                  >
                    {{ hist.base }}
                  </YTableTd>
                </template>

                <template v-else-if="hist.revision_id && hist.detal_id">
                  <YTableTd
                    class="link"
                    :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                    @click="handleClickRevision(hist.detal_id, hist.type)"
                  >
                    {{ hist.base }}
                  </YTableTd>
                </template>

                <template v-else-if="hist.revision_id && hist.product_id">
                  <YTableTd
                    class="link"
                    :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                    @click="handleClickRevision(hist.product_id, hist.type)"
                  >
                    {{ hist.base }}
                  </YTableTd>
                </template>

                <template v-else>
                  <YTableTd
                    :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                  >
                    {{ hist.base }}
                  </YTableTd>
                </template>
              </YTableRowNew>
            </template>
          </YTableNew>
        </section>
      </div>

      <div class="movement-object__buttons">
        <YButton
          class="editor-buttons__button"
          size="small"
          type="primary"
          :data-testid="`MovementObject-ButtonsRight-Print`"
          @click="printPage"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
      </div>

      <ModalUpComing
        :data-testid="`MovementObject-MovementObject-ModalUpComing-UpComingModal${state.waybillId}`"
        :open="state.isShowWaybillModal"
        :waybill-id="state.waybillId"
        @unmount-close="unmountCloseModal"
      />

      <ModalShComlitUpdate
        :complit-id="state.shComplitId"
        :open="state.isShowShComplitModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalDetal
        :id="state.selectedId"
        :open="state.isShowDetalModal"
        @unmount="unmountCloseModal"
      />

      <ModalCbed
        :id="state.selectedId"
        :open="state.isShowCbedModal"
        @unmount="unmountCloseModal"
      />

      <ModalProduct
        :id="state.selectedId"
        :open="state.isShowProductModal"
        @unmount="unmountCloseModal"
      />

      <Loader
        v-if="state.loader"
        data-testid="MovementObject-MovementObject-Loader-Loading"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import { reactive, computed, onUnmounted, onMounted, watch } from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { $tt } from '@/utils/translate';

import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import { handleScroll } from '@/utils/pagination';
import { printFromHtml } from '@/utils/print/print-from-html';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue';
import { useRouter } from 'vue-router';
import {
  EntityTypes,
  IzdType,
  ModelCbed,
  ModelDetal,
  ModelProduct,
  openInNewTab
} from '@pksep/zod-shared';
import { useShipmentStore } from '@/stores/shipments';
import { nextTick } from 'process';
import { ProductTypeEnum } from '@/utils/enums';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import useCalendar from '@/extensions/use-calendar';
import { getTimeForRequest } from '@/utils/date/default-date';

const router = useRouter();
const movementObjectStore = useMovementObjectStore();
const shipmentsStore = useShipmentStore();

const { range, handleChange } = useCalendar();

const assigneType = {
  [IzdType.product]: ProductTypeEnum.product,
  [IzdType.cbed]: ProductTypeEnum.cbed,
  [IzdType.detal]: ProductTypeEnum.detal
};

const state = reactive({
  loader: false,
  page: 0,
  data: null,
  isPrint: false,
  isShowShComplitModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  selectedId: null,
  shComplitId: null,
  date: {
    start: null,
    end: null
  },
  waybillId: null,
  isShowWaybillModal: false,
  movementObjectsHistoryCount: computed(
    () => movementObjectStore.movementObjectsHistoryCount
  ),
  movementObjectsHistory: computed(
    () => movementObjectStore.movementObjectsHistory
  ),
  byParents: {
    productIds: [],
    cbedIds: [],
    detalIds: []
  },
  isCanFetch: true
});

const unmountCloseModal = (): void => {
  state.isShowShComplitModal = false;
  state.isShowWaybillModal = false;
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.selectedId = null;
};

const unmountParentFilter = async (data: IParentItems[]): Promise<void> => {
  state.byParents = {
    productIds: [],
    cbedIds: [],
    detalIds: []
  };

  data.forEach(item => {
    if (item.type === EntityTypes.product) {
      state.byParents.productIds.push(item.id);
    }
    if (item.type === EntityTypes.cbed) {
      state.byParents.cbedIds.push(item.id);
    }
    if (item.type === EntityTypes.detal) {
      state.byParents.detalIds.push(item.id);
    }
  });

  clearHistory();
  await fetchHistory();
};

/**
 * Обрабатывает клик по наименованию
 *
 * Открывает модальное окно элемента
 * @param item
 */
const handleClickOnName = (item: {
  product?: ModelProduct;
  cbed?: ModelCbed;
  detal?: ModelDetal;
  type: IzdType;
}) => {
  state.selectedId = item.product?.id || item.cbed?.id || item.detal?.id;

  switch (item.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;

    case IzdType.product:
      state.isShowProductModal = true;
      break;

    case IzdType.detal:
      state.isShowDetalModal = true;
      break;
  }
};

const handleClickShComplit = async (id: number): Promise<void> => {
  const res = await shipmentsStore.fetchShComplitByIdHead(id);

  if (!res) {
    showMessage('', 'Невозможно открыть отгрузку, либо она уже отменена', 'w');
    return;
  }

  state.shComplitId = id;
  state.isShowShComplitModal = true;
};

const handleClickRevision = (id: number, type: string): void => {
  const route = router.resolve({
    name: 'revision',
    params: {
      entityId: id,
      entityType: type
    }
  });

  openInNewTab(route.fullPath);
};

watch([() => range.value.start, () => range.value.end], () => {
  clearHistory();
  fetchHistory();
});

const clearHistory = (): void => {
  state.page = 0;
  movementObjectStore.clearMovementObjectHistory();
};

const fetchHistory = async (): Promise<void> => {
  if (!state.isCanFetch) return;
  state.isCanFetch = false;
  state.loader = true;

  const date = getTimeForRequest(range.value);

  await movementObjectStore.fetchOneObjectHistory({
    byParents: state.byParents,
    date,
    page: state.page
  });

  nextTick(() => {
    state.isCanFetch = true;
  });
  state.loader = false;
};

const paginationFetch = async (): Promise<any> => {
  state.page++;
  const res = await fetchHistory();
  return res;
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.movementObjectsHistoryCount,
    itemsLength: state.movementObjectsHistory.length,
    state: state,
    scrollElement: '.movement-object__table'
  });
};

const printPage = (): void => {
  state.isPrint = true;
  printFromHtml('#movement-object');
};

const openComing = (waybillId: number): void => {
  if (!waybillId) return showMessage('', 'Приход не найден', 'w');
  state.waybillId = waybillId;
  state.isShowWaybillModal = true;
};

onMounted(async () => {
  clearHistory();
  await fetchHistory();
});

onUnmounted(() => {
  clearHistory();
});
</script>

<style scoped>
.movement-object {
}

.movement-object__content {
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 382px auto;
  grid-template-rows: 44px auto;
  grid-template-areas:
    'filter filter'
    'table table'
    'footer footer';
}

.movement-object__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 338px);
}

.movement-object__filters {
  display: grid;
  grid-template-columns: 400px 1fr;
  justify-content: start;
  gap: 10px;
  margin-bottom: 15px;
  grid-area: filter;

  & :deep(.select-list-yui-kit) {
    --width: 400px;
  }
}

.movement-object__buttons {
  justify-self: end;
  height: initial;
  width: inherit;
}

.movement-object__section {
  padding: 10px;
  background-color: var(--white);
  border-radius: 10px;
  grid-area: table;
}

.movement-object__table {
  height: calc(100vh - 308px);

  & .table-td {
    --td-vertical-padding: 11px;
  }

  & th {
    height: 66px;
  }

  & th.movement-object-table__th-number {
    width: 45px;
  }

  & th.movement-object-table__th_date {
    width: 300px;
  }

  & th.movement-object-table__th_name {
    width: 400px;
  }

  & th.movement-object-table__th_type {
    width: 70px;
  }

  & th.movement-object-table__th_start-remaining,
  & th.movement-object-table__th_end-remaining {
    width: 125px;
  }

  & th.movement-object-table__th_income {
    width: 150px;
  }

  & th.movement-object-table__th_base {
    width: 400px;
  }
}

span.movement-object__table__td-coming {
  display: inline-flex;
  align-items: center;
  place-content: center;
  text-align: center;
  color: var(--success-color);
  position: relative;

  &.text-underline::after {
    content: '';
    position: absolute;
    bottom: -2px;
    margin-left: auto;
    margin-right: auto;
    width: 100%;
    height: 1px;
    background-color: var(--success-color);
  }
}

span.movement-object__table__td-consumption {
  color: var(--error-dark-color);
  display: inline-flex;
  align-items: center;
  place-content: center;
}

:deep(button.date-picker-yui-kit__header-btn) {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}

.editor-button__right {
  display: grid;
  grid-auto-flow: column;
  grid-column-start: 3;
  gap: 18px;
  justify-self: end;
}

button.editor-buttons__button.button-yui-kit {
  height: 40px;
}

.movement-object__wrapper {
  display: flex;
  justify-content: center;
}
</style>

<style>
@media print {
  .movement-object {
    rotate: 90deg;
    background-color: var(--background-light-color) !important;
    -webkit-print-color-adjust: exact; /* Forces background color to print */
    print-color-adjust: exact;
  }
}
</style>
