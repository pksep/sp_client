<template>
  <BasePage class="cycles-page" data-testid="CyclesPage">
    <template #title>{{ isTest ? 'Тестовые циклы' : 'Циклы' }}</template>

    <template #default>
      <div class="cycles-page__content" :aria-busy="isSaving || isLoading">
        <div
          v-for="column in columns"
          :key="column.key"
          class="cycles-page__column"
        >
          <h2 class="cycles-page__heading">{{ column.title }}</h2>
          <CycleArchiveTable
            :cycles="column.isArchived ? archivedRows : activeRows"
            :dragged-cycle="draggedCycle"
            :is-saving="isSaving || isLoading"
            :selected-cycle-id="selectedCycleId"
            :table-key="column.key"
            @drag-end="endCycleDrag"
            @drag-start="startCycleDrag"
            @drop-cycle="dropTarget = column.isArchived"
            @search="onSearch($event, column.isArchived)"
            @select="selectCycle"
          />
        </div>
      </div>

      <div class="cycles-page__buttons">
        <YButton
          class="cycles-page__button"
          data-testid="CyclesPage-CreateBtn"
          size="small"
          :disabled="isSaving"
          @click="goToCreate"
        >
          <template #left-icon>
            <YIcon name="plus16" :height="16" :width="16" />
          </template>
          <template #default>Создать</template>
        </YButton>

        <YButton
          class="cycles-page__button"
          data-testid="CyclesPage-CopyBtn"
          size="small"
          :disabled="!selectedCycleId || isSaving"
          @click="goToCopy"
        >
          <template #left-icon>
            <YIcon
              class="cycles-page__copy-icon"
              name="copy"
              :height="16"
              :width="16"
            />
          </template>
          <template #default>Создать копию</template>
        </YButton>

        <YButton
          class="cycles-page__button"
          data-testid="CyclesPage-EditBtn"
          size="small"
          :disabled="!selectedCycleId || isSaving"
          @click="goToEdit"
        >
          <template #left-icon>
            <YIcon name="editing" :height="16" :width="16" />
          </template>
          <template #default>Редактировать</template>
        </YButton>
        <YButton
          v-if="selectedCycle"
          data-testid="CyclesPage-ArchiveBtn"
          size="small"
          :disabled="isSaving || isLoading"
          @click="pendingDelete = selectedCycle"
        >
          <template #left-icon><YIcon :name="IconNameEnum.trash" :height="16" :width="16" /></template>
          <template #default>Удалить</template>
        </YButton>
      </div>
      <ModalConfirm
        v-if="pendingDelete"
        data-testid="CyclesPage-ConfirmDelete"
        :open="true"
        cancel-label="Отмена"
        confirm-label="Удалить"
        @unmount-close="pendingDelete = null"
        @unmount-confirm="archiveCycle"
      >
        <template #title>Удалить цикл?</template>
        Цикл «{{ pendingDelete.name }}» будет полностью удалён. Восстановить его нельзя.
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IconNameEnum } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import CycleArchiveTable from './components/CycleArchiveTable.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { orderVisibleCycles } from '@/utils/cycle-catalog';
import type { ICycle } from '@/stores/interfaces/cycle';
import { useOperationVariableStore } from '@/stores/operation-variable';
import useCyclesApi from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import { showMessage } from '@/utils';

defineOptions({ name: 'CyclesPage' });

const columns = [
  {
    key: 'Active',
    title: 'Активные',
    isArchived: false
  },
  {
    key: 'Archive',
    title: 'Неактивные',
    isArchived: true
  }
];

const router = useRouter();
const route = useRoute();
const isTest = computed(() => route.meta.testCycles === true);
const editorName = computed(() =>
  isTest.value ? 'test-cycles-editor' : 'cycles-editor'
);
const catalogue = ref<ICycle[]>([]);
const opVarStore = useOperationVariableStore();
const cyclesApi = useCyclesApi();
const operationsApi = useOperationsApi();

const activeSearch = ref('');
const archiveSearch = ref('');
const activeRows = ref<ICycle[]>([]);
const archivedRows = ref<ICycle[]>([]);
const selectedCycleId = ref<number | null>(null);
const selectedCycle = computed(() => [...activeRows.value, ...archivedRows.value].find(cycle => cycle.id === selectedCycleId.value));
const pendingDelete = ref<ICycle | null>(null);
const draggedCycle = ref<ICycle | null>(null);
const dropTarget = ref<boolean | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);

const syncRows = (): void => {
  const matches = (cycle: ICycle, query: string): boolean =>
    cycle.name.toLowerCase().includes(query.trim().toLowerCase());

  activeRows.value = catalogue.value.filter(
    cycle => !cycle.isArchived && matches(cycle, activeSearch.value)
  );
  archivedRows.value = catalogue.value.filter(
    cycle => cycle.isArchived && matches(cycle, archiveSearch.value)
  );
};

watch([() => catalogue.value, activeSearch, archiveSearch], syncRows, {
  deep: true,
  immediate: true
});

const onSearch = (value: string, isArchived: boolean): void => {
  if (isArchived) {
    archiveSearch.value = value;
  } else {
    activeSearch.value = value;
  }
};

const selectCycle = (id: number): void => {
  selectedCycleId.value = selectedCycleId.value === id ? null : id;
};

const goToCreate = (): void => {
  router.push({ name: editorName.value });
};

const goToCopy = (): void => {
  if (!selectedCycleId.value) return;

  router.push({
    name: editorName.value,
    query: { copyFrom: String(selectedCycleId.value) }
  });
};

const goToEdit = (): void => {
  if (!selectedCycleId.value) return;

  router.push({
    name: editorName.value,
    params: { id: selectedCycleId.value }
  });
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;

  return fallback;
};

const archiveCycle = async (): Promise<void> => {
  const cycle = pendingDelete.value;
  if (!cycle || isSaving.value || cycle.id !== selectedCycle.value?.id) return;

  isSaving.value = true;
  try {
    await cyclesApi.deleteCycle(cycle.id);
    catalogue.value = catalogue.value.filter(item => item.id !== cycle.id);
    selectedCycleId.value = null;
    showMessage('', 'Цикл удалён', 's');
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось удалить цикл'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const transferCycle = async (
  cycle: ICycle,
  isArchived: boolean
): Promise<void> => {
  if (isSaving.value || Boolean(cycle.isArchived) === isArchived) {
    syncRows();
    return;
  }

  isSaving.value = true;

  try {
    const saved = await cyclesApi.setCycleArchived(
      cycle.id,
      isArchived,
      opVarStore.allOperations
    );
    catalogue.value = catalogue.value.map(item =>
      item.id === saved.id ? saved : item
    );
    selectedCycleId.value = saved.id;
    showMessage(
      '',
      isArchived ? 'Цикл стал неактивным' : 'Цикл активирован',
      's'
    );
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось переместить цикл'), 'e');
  } finally {
    syncRows();
    isSaving.value = false;
  }
};

const startCycleDrag = (cycle: ICycle): void => {
  draggedCycle.value = cycle;
  dropTarget.value = null;
};

const endCycleDrag = async (): Promise<void> => {
  const cycle = draggedCycle.value;
  const isArchived = dropTarget.value;

  draggedCycle.value = null;
  dropTarget.value = null;

  if (
    cycle &&
    isArchived !== null &&
    Boolean(cycle.isArchived) !== isArchived
  ) {
    await transferCycle(cycle, isArchived);
    return;
  }

  if (!cycle || cycle.isArchived || isSaving.value) {
    syncRows();
    return;
  }

  const next = orderVisibleCycles(catalogue.value, activeRows.value);
  if (!next) {
    syncRows();
    return;
  }

  isSaving.value = true;
  try {
    await cyclesApi.reorder(
      next.filter(item => !item.isArchived).map(item => item.id),
      isTest.value
    );
    catalogue.value = next;
  } catch (error: unknown) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить порядок циклов'),
      'e'
    );
  } finally {
    syncRows();
    isSaving.value = false;
  }
};

const loadCycles = async (): Promise<void> => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const operations = await operationsApi.fetchOperations();
    opVarStore.setOperations(operations);

    const cycles = await cyclesApi.fetchCycles(operations, true, isTest.value);
    catalogue.value = cycles;

    if (
      selectedCycleId.value &&
      !cycles.some(cycle => cycle.id === selectedCycleId.value)
    ) {
      selectedCycleId.value = null;
    }
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось загрузить циклы'), 'e');
  } finally {
    isLoading.value = false;
  }
};

watch(isTest, (): void => {
  selectedCycleId.value = null;
  catalogue.value = [];
  void loadCycles();
});

onMounted(loadCycles);
</script>

<style scoped>
.cycles-page__content {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.cycles-page__column {
  min-width: 0;
}

.cycles-page__heading {
  margin: 0 0 8px;
  font-size: 18px;
}

.cycles-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}

.cycles-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

:deep(.cycles-page__copy-icon path) {
  fill: currentColor;
}

@media (max-width: 760px) {
  .cycles-page__content {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
