<template>
  <BasePage class="cycles-page" data-testid="CyclesPage">
    <template #title>Циклы</template>

    <template #default>
      <div class="cycles-page__content">
        <div class="cycles-page__column">
          <div class="cycles-page__list-wrapper">
            <YTableNew
              class="cycles-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="cycles-page__head-row">
                  <YTableTh class="cycles-page__th cycles-page__cell">
                    №
                  </YTableTh>

                  <YTableTh class="cycles-page__th cycles-page__cell">
                    Название
                  </YTableTh>

                  <YTableTh class="cycles-page__th cycles-page__cell">
                    Описание
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="searchQuery"
                  class="cycles-page__search"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="onSearch"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="cycle in filteredCycles"
                  :key="cycle.id"
                  class="cycles-page__row"
                  :class="{
                    'cycles-page__row_active': selectedCycleId === cycle.id
                  }"
                  :data-testid="`CyclesPage-Row-${cycle.id}`"
                  @click="selectCycle(cycle.id)"
                >
                  <YTableTd
                    class="cycles-page__td cycles-page__cell cycles-page__td_center"
                  >
                    {{ cycle.id }}
                  </YTableTd>

                  <YTableTd class="cycles-page__td cycles-page__cell">
                    {{ cycle.name }}
                  </YTableTd>

                  <YTableTd class="cycles-page__td cycles-page__cell">
                    {{ cycle.description }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <!-- Кнопки -->
          <div class="cycles-page__buttons">
            <YButton
              class="cycles-page__button"
              data-testid="CyclesPage-CreateBtn"
              size="small"
              @click="goToCreate"
            >
              <template #left-icon>
                <YIcon
                  class="cycles-page__button-icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Создать </template>
            </YButton>

            <YButton
              class="cycles-page__button"
              data-testid="CyclesPage-CopyBtn"
              size="small"
              :disabled="!selectedCycleId"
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
              :disabled="!selectedCycleId"
              @click="goToEdit"
            >
              <template #left-icon>
                <YIcon name="editing" :height="16" :width="16" />
              </template>

              <template #default> Редактировать</template>
            </YButton>

            <YButton
              class="cycles-page__button"
              data-testid="CyclesPage-DeleteBtn"
              size="small"
              :disabled="!selectedCycleId || isDeleting"
              @click="handleDelete"
            >
              <template #left-icon>
                <YIcon name="archive" :height="16" :width="16" />
              </template>

              <template #default>Удалить</template>
            </YButton>
          </div>
        </div>
      </div>

      <ModalConfirm
        data-testid="CyclesPage-DeleteConfirm"
        :open="isShowDeleteConfirm"
        @unmount-close="hideDeleteConfirm"
        @unmount-confirm="confirmDelete"
      >
        <template #title>Удалить цикл</template>
        Вы уверены, что хотите удалить цикл «{{ selectedCycleName }}»?
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { useCycleStore } from '@/stores/cycle';
import { useOperationVariableStore } from '@/stores/operation-variable';
import useCyclesApi from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import { showMessage } from '@/utils';

defineOptions({ name: 'CyclesPage' });

const router = useRouter();
const cycleStore = useCycleStore();
const opVarStore = useOperationVariableStore();
const cyclesApi = useCyclesApi();
const operationsApi = useOperationsApi();

const searchQuery = ref('');
const searchStr = ref('');
const selectedCycleId = ref<number | null>(null);
const isLoading = ref(false);
const isDeleting = ref(false);
const isShowDeleteConfirm = ref(false);

const selectedCycleName = computed<string>(() => {
  return (
    cycleStore.allCycles.find(cycle => cycle.id === selectedCycleId.value)
      ?.name ?? ''
  );
});

const filteredCycles = computed(() => {
  const q = searchStr.value.trim().toLowerCase();
  if (!q) return cycleStore.allCycles;
  return cycleStore.allCycles.filter(c => c.name.toLowerCase().includes(q));
});

const onSearch = (value: string): void => {
  searchStr.value = value;
};

const selectCycle = (id: number): void => {
  selectedCycleId.value = selectedCycleId.value === id ? null : id;
};

const goToCreate = (): void => {
  router.push({ name: 'cycles-editor' });
};

const goToCopy = (): void => {
  if (!selectedCycleId.value) return;

  router.push({
    name: 'cycles-editor',
    query: { copyFrom: String(selectedCycleId.value) }
  });
};

const goToEdit = (): void => {
  if (!selectedCycleId.value) return;
  router.push({ name: 'cycles-editor', params: { id: selectedCycleId.value } });
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const handleDelete = (): void => {
  if (!selectedCycleId.value) return;

  isShowDeleteConfirm.value = true;
};

const hideDeleteConfirm = (): void => {
  isShowDeleteConfirm.value = false;
};

const confirmDelete = async (): Promise<void> => {
  const cycleId = selectedCycleId.value;
  if (!cycleId || isDeleting.value) return;

  isDeleting.value = true;

  try {
    await cyclesApi.deleteCycle(cycleId);
    cycleStore.deleteCycle(cycleId);
    selectedCycleId.value = null;
    showMessage('', 'Цикл удалён', 's');
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось удалить цикл'), 'e');
  } finally {
    isDeleting.value = false;
  }
};

const loadCycles = async (): Promise<void> => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const operations = await operationsApi.fetchOperations();
    opVarStore.setOperations(operations);

    const cycles = await cyclesApi.fetchCycles(operations);
    cycleStore.setCycles(cycles);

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

onMounted(loadCycles);
</script>

<style scoped>
.cycles-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.cycles-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  max-width: 600px;
}

.cycles-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.cycles-page__table {
  height: calc(100vh - 331px);
}

.cycles-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.cycles-page__cell:first-child {
  width: 64px;
  text-align: center;
}

.cycles-page__cell:nth-child(2) {
  width: 160px;
}

.cycles-page__cell:nth-child(3) {
  width: auto;
}

.cycles-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.cycles-page__row {
  cursor: pointer;
}

.cycles-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.cycles-page__td {
  hyphens: auto;
}

.cycles-page__td_center {
  text-align: center;
}

/* ══════════════════════════ BUTTONS ════════════════════════════════════════ */
.cycles-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.cycles-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.cycles-page__button-icon {
  display: flex;
}

:deep(.cycles-page__copy-icon path) {
  fill: currentColor;
}
</style>
