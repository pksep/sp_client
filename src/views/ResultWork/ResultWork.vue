<template>
  <BasePage id="result-work" class="result-work" data-testid="ResultWork">
    <template #title> Результаты работы </template>
    <template #default>
      <div class="result-work__content">
        <div
          class="result-work__responsible-block"
          data-testid="ResultWork-ResponsibleBlock"
        >
          <YCalendar
            data-testid="ResultWork-ResponsibleBlock-Calendar"
            is-range
            :range
            @change="handleRange"
          />

          <YBaseFilter
            v-model="stateTable.choosenUsers"
            class="result-work__select"
            data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
            default-option="Все"
            title="Сотрудники:"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :options="stateTable.userInitials"
            @change="clearUserFilter"
            @click="selectUser"
          />

          <YBaseFilter
            v-model="stateTable.selectTypeOperation"
            class="result-work__responsible-select-list"
            data-testid="ResultWork-ResponsibleBlock-SelectOperation"
            default-option="Все"
            title="Тип операции:"
            is-posible-to-clear
            is-search
            :options="stateTable.allTypeOperations"
            @change="unmountOperation"
          />

          <YButton
            data-testid="ResultWork-ResponsibleBlock-Clear"
            size="small"
            type="primary"
            :disabled="isClearDisabled"
            @click="clearResponsibleUser"
          >
            Сбросить
          </YButton>
        </div>

        <div class="result-work__table-wrapper">
          <TableResultWorkers
            :items="stateTable.items"
            :search-value="stateTable.searchString"
            :total-time="stateTable.resultTime"
            @unmount-scroll="callPagination"
            @unmount-search="handleSearch"
          />
        </div>

        <YButton
          class="result-work__print-button no-print"
          data-testid="ResultWork-Button-Print"
          size="small"
          @click="printPage"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>

        <ModalUsersList
          :data-testid="`ResultWork-ModalUsersList`"
          :open-modal="state.openModal"
          :users-list="stateTable.responsibleUserIds"
          @close="state.openModal = false"
          @unmount="unmountUser"
        />

        <Loader v-if="state.loader" data-testid="ResultWork-Loader" />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, watch } from 'vue';

import TableResultWorkers from '@/components/ResultWork/ResultWorkTable.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { useOperationStore } from '@/stores/operation';
import { areDatesEqual } from '@/utils';

import BasePage from '@/components/BasePage/BasePage.vue';
import useResultWorkTable from '@/components/ResultWork/extensions/use-result-work-table';
import printJS from 'print-js';

const operationStore = useOperationStore();

const props = defineProps<{
  q?: string;
  userId?: string;
  startDate?: string | null;
  endDate?: string | null;
  responsibleUserIds: string[];
  typeOperation: string;
}>();

const {
  fetchMarks,
  state: stateTable,
  callPagination,
  handleRange,
  handleSearch,
  range,
  reset,
  initUsersFilter,
  unmountUser,
  clearUserFilter,
  unmountOperation,
  initOperation
} = useResultWorkTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          const res = await calle();

          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  },
  filters: {
    q: props.q,
    responsibleUserIds: props.responsibleUserIds
      ? Array.isArray(props.responsibleUserIds)
        ? props.responsibleUserIds.map(Number)
        : [Number(props.responsibleUserIds)]
      : [],
    selectTypeOperation: props.typeOperation
      ? Number(props.typeOperation)
      : undefined,
    rangeStart: props.startDate
      ? new Date(props.startDate)
      : props.startDate === null
        ? null
        : undefined,
    rangeEnd: props.endDate
      ? new Date(props.endDate)
      : props.endDate === null
        ? null
        : undefined
  }
});

const state = reactive({
  entity: {
    typeOperation: null,
    updateData: false
  },
  selectTypeOperation: null,
  noOpenModal: false,
  countUsers: 0,
  loader: true,
  isClearDisabled: true,
  isClearFilter: false,
  openModal: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  allTypeOperations: [],
  keyModalUser: 0,
  totalTime: 0
});

const isClearDisabled = computed(() => {
  return (
    state.selectTypeOperation === null &&
    areDatesEqual(new Date(), range.value.start) &&
    areDatesEqual(new Date(), range.value.end) &&
    stateTable.userInitials.length === 0
  );
});

watch(
  () => props.typeOperation,
  () => {
    state.selectTypeOperation = props.typeOperation
      ? Number(props.typeOperation)
      : null;
  }
);

watch(
  () => [state.selectTypeOperation, range.value],
  () => {
    if (
      state.selectTypeOperation === 'Все' &&
      areDatesEqual(new Date(), range.value.start) &&
      areDatesEqual(new Date(), range.value.end) &&
      stateTable.userInitials.length === 0
    ) {
      state.isClearDisabled = true;
      state.isClearFilter = false;
    } else {
      state.isClearDisabled = false;
    }
  }
);

const printPage = (): void => {
  printJS({
    printable: 'result-work',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Результаты работы',
    font_size: '10pt',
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

        .no-print {
          display: none !important;
        }
      }
    `
  });
};

const selectUser = (): void => {
  state.openModal = true;
};

const clearResponsibleUser = (): void => {
  reset();
  state.selectTypeOperation = null;
  state.entity.typeOperation = null;
  nextTick(() => {
    fetchMarks();
  });
};

const init = async (): Promise<void> => {
  await Promise.allSettled([initOperation(), initUsersFilter(), fetchMarks()]);
  state.loader = false;
};

onMounted(async () => {
  init();
});
</script>

<style scoped>
.result-work__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.result-work__responsible-block {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

button.button-yui-kit.outline-yui-kit.result-work__responsible-select-employee {
  border-radius: 10px;
  padding: 10px 13px;
  border-color: var(--border-color);
  color: var(--text-neutral-color);
  background: var(--white);
  font-size: 14px;
  &:hover {
    border-color: var(--border-primary-color);
  }
  &:focus-visible,
  &:focus {
    border-color: var(--border-color);
  }
  &.active {
    cursor: pointer;
    color: var(--primary-color);
    border-color: var(--border-primary-color);
  }
}

.result-work .result-work__select {
  --filter-padding: 11px 10px;
  width: auto;
  & :deep(.filter__header) {
    max-width: inherit;
  }
}

.result-work__table-wrapper {
  padding: 15px 6px 15px 15px;
  background-color: var(--white);
  border-radius: 10px;
}

.result-work__table-wrapper:not(:has(.scroll-wrapper__track_vertical)) {
  padding: 15px;
}

.result-work .result-work__select :deep(.filter__options) {
  display: none;
}

.result-work__responsible-select-list {
  & :deep(.filter__header) {
    padding-block: 11px;
    width: inherit;
    max-width: calc(161px + 20ch);
  }

  & :deep(.filter__options) {
    max-height: 425px;
  }
}

:deep(button.date-picker-yui-kit__header-btn) {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}

.result-work__print-button {
  align-self: flex-end;
}
</style>
