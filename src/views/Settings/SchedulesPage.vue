<template>
  <BasePage class="schedules-page" data-testid="SchedulesPage">
    <template #title>Графики</template>

    <template #default>
      <div class="schedules-page__content">
        <div class="schedules-page__column">
          <div class="schedules-page__list-wrapper">
            <YTableNew
              class="schedules-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="schedules-page__head-row">
                  <YTableTh class="schedules-page__th schedules-page__cell">
                    №
                  </YTableTh>
                  <YTableTh class="schedules-page__th schedules-page__cell">
                    Название
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="searchQuery"
                  class="schedules-page__search"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="onSearch"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(schedule, index) in filteredSchedules"
                  :key="schedule.id"
                  class="schedules-page__row settings-record-row"
                  :class="{
                    'schedules-page__row_active':
                      selectedScheduleId === schedule.id
                  }"
                  :data-testid="`SchedulesPage-Row-${schedule.id}`"
                  @click="selectSchedule(schedule.id)"
                >
                  <YTableTd
                    class="schedules-page__td schedules-page__cell schedules-page__td_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd class="schedules-page__td schedules-page__cell">
                    {{ schedule.name }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <div class="schedules-page__buttons">
            <YButton
              class="schedules-page__button"
              data-testid="SchedulesPage-CreateBtn"
              size="small"
              @click="handleCreate"
            >
              <template #left-icon>
                <YIcon
                  class="schedules-page__button-icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>
              <template #default>Создать</template>
            </YButton>

            <YButton
              class="schedules-page__button"
              data-testid="SchedulesPage-EditBtn"
              size="small"
              :disabled="!selectedScheduleId"
              @click="handleEdit"
            >
              <template #left-icon>
                <YIcon name="editing" :height="16" :width="16" />
              </template>
              <template #default>Редактировать</template>
            </YButton>

            <YButton
              class="schedules-page__button"
              data-testid="SchedulesPage-DeleteBtn"
              size="small"
              :disabled="!selectedScheduleId"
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

      <ModalRight
        v-if="modalState.open"
        class="schedules-modal"
        :open="modalState.open"
        @unmount-close="closeModal"
      >
        <template #title>
          {{
            modalState.mode === 'create'
              ? 'Создание графика'
              : 'Редактирование графика'
          }}
        </template>

        <template #default>
          <div class="schedules-modal__field">
            <div class="schedules-modal__label">Название</div>
            <YInput
              v-model="modalState.form.name"
              class="minor"
              data-testid="SchedulesModal-Name"
              placeholder="Введите название"
            />
          </div>

          <div class="schedules-modal__field">
            <div class="schedules-modal__label">Описание</div>
            <YTextarea
              v-model="modalState.form.description"
              class="schedules-modal__textarea"
              data-testid="SchedulesModal-Description"
              placeholder="Введите описание"
              type="minor"
            />
          </div>

          <div class="schedules-modal__filters-row">
            <div class="schedules-modal__filter-field">
              <div class="schedules-modal__label">Тип графика:</div>
              <YBaseFilter
                v-model="modalState.form.type"
                class="schedules-modal__filter"
                data-testid="SchedulesModal-Type"
                default-option="Линейный график"
                :options="scheduleTypeOptions"
              />
            </div>

            <div class="schedules-modal__filter-field">
              <div class="schedules-modal__label">Переменная:</div>
              <YBaseFilter
                v-model="modalState.form.variableId"
                class="schedules-modal__filter"
                data-testid="SchedulesModal-Variable"
                default-option="Не выбрано"
                is-search
                :options="variableOptions"
              />
            </div>
          </div>
        </template>

        <template #bottom>
          <div class="schedules-modal__buttons">
            <YButton
              data-testid="SchedulesModal-Cancel"
              type="outline"
              @click="closeModal"
            >
              Отменить
            </YButton>

            <YButton
              data-testid="SchedulesModal-Save"
              :disabled="isSaving"
              @click="saveSchedule"
            >
              Сохранить
            </YButton>
          </div>
        </template>
      </ModalRight>

      <ModalConfirm
        :open="isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="confirmDelete"
      >
        <template #title>Удалить график</template>
        Вы уверены, что хотите удалить график?
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  Input as YInput,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Textarea as YTextarea
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalRight from '@/UI/ModalRight.vue';
import useSchedulesApi from '@/api/schedules';
import useVariablesApi from '@/api/variables';
import { useSchedulesStore } from '@/stores/schedules';
import { useOperationVariableStore } from '@/stores/operation-variable';
import type {
  ISchedulePayload,
  ScheduleType
} from '@/stores/interfaces/schedule';
import { showMessage } from '@/utils';

defineOptions({ name: 'SchedulesPage' });

const schedulesApi = useSchedulesApi();
const variablesApi = useVariablesApi();
const schedulesStore = useSchedulesStore();
const variablesStore = useOperationVariableStore();

const schedules = computed(() => schedulesStore.allSchedules);
const variables = computed(() => variablesStore.allVariables);
const searchQuery = ref('');
const searchStr = ref('');
const selectedScheduleId = ref<number | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);
const isShowConfirm = ref(false);

const scheduleTypeOptions: Array<{ key: ScheduleType; value: string }> = [
  { key: 'linear', value: 'Линейный график' },
  { key: 'step', value: 'Спидометр' }
];

const variableOptions = computed(() =>
  variables.value.map(variable => ({
    key: String(variable.id),
    value: variable.name
  }))
);

const filteredSchedules = computed(() => {
  const q = searchStr.value.trim().toLowerCase();
  if (!q) return schedules.value;
  return schedules.value.filter(schedule =>
    schedule.name.toLowerCase().includes(q)
  );
});

const modalState = reactive<{
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  form: {
    name: string;
    description: string;
    type: ScheduleType;
    variableId: string;
  };
}>({
  open: false,
  mode: 'create',
  editId: null,
  form: {
    name: '',
    description: '',
    type: 'linear',
    variableId: ''
  }
});

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const onSearch = (value: string) => {
  searchStr.value = value;
};

const selectSchedule = (id: number) => {
  selectedScheduleId.value = selectedScheduleId.value === id ? null : id;
};

const resetForm = () => {
  modalState.form.name = '';
  modalState.form.description = '';
  modalState.form.type = 'linear';
  modalState.form.variableId = variables.value[0]
    ? String(variables.value[0].id)
    : '';
};

const handleCreate = () => {
  modalState.mode = 'create';
  modalState.editId = null;
  resetForm();
  modalState.open = true;
};

const handleEdit = () => {
  if (!selectedScheduleId.value) return;

  const schedule = schedulesStore.getScheduleById(selectedScheduleId.value);
  if (!schedule) return;

  modalState.mode = 'edit';
  modalState.editId = schedule.id;
  modalState.form.name = schedule.name;
  modalState.form.description = schedule.description;
  modalState.form.type = schedule.type;
  modalState.form.variableId = schedule.variableId
    ? String(schedule.variableId)
    : '';
  modalState.open = true;
};

const closeModal = () => {
  modalState.open = false;
};

const buildSchedulePayload = (): ISchedulePayload => {
  const currentSchedule = modalState.editId
    ? schedulesStore.getScheduleById(modalState.editId)
    : null;
  const variableId = Number(modalState.form.variableId);

  return {
    name: modalState.form.name.trim(),
    description: modalState.form.description,
    type: modalState.form.type,
    variableId,
    data: currentSchedule?.data ?? {}
  };
};

const saveSchedule = async () => {
  if (!modalState.form.name.trim()) return;
  if (isSaving.value) return;
  if (!modalState.form.variableId) {
    showMessage('', 'Выберите переменную для графика', 'w');
    return;
  }

  const payload = buildSchedulePayload();

  isSaving.value = true;

  try {
    if (modalState.mode === 'create') {
      const schedule = await schedulesApi.createSchedule(payload);
      schedulesStore.upsertSchedule(schedule);
      selectedScheduleId.value = schedule.id;
      showMessage('', 'График создан', 's');
    } else if (modalState.mode === 'edit' && modalState.editId) {
      const schedule = await schedulesApi.updateSchedule(
        modalState.editId,
        payload
      );
      schedulesStore.upsertSchedule(schedule);
      selectedScheduleId.value = schedule.id;
      showMessage('', 'График обновлен', 's');
    }

    closeModal();
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось сохранить график'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const handleDelete = () => {
  if (!selectedScheduleId.value) return;
  isShowConfirm.value = true;
};

const hideConfirm = () => {
  isShowConfirm.value = false;
};

const confirmDelete = async () => {
  if (!selectedScheduleId.value) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    await schedulesApi.deleteSchedule(selectedScheduleId.value);
    schedulesStore.deleteSchedule(selectedScheduleId.value);
    selectedScheduleId.value = null;
    isShowConfirm.value = false;
    showMessage('', 'График удален', 's');
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось удалить график'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const loadData = async () => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const [variablesList, schedulesList] = await Promise.all([
      variablesApi.fetchVariables(),
      schedulesApi.fetchSchedules()
    ]);

    variablesStore.setVariables(variablesList);
    schedulesStore.setSchedules(schedulesList);

    if (
      selectedScheduleId.value &&
      !schedulesList.some(schedule => schedule.id === selectedScheduleId.value)
    ) {
      selectedScheduleId.value = null;
    }
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить графики'),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadData);
</script>

<style scoped>
.schedules-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.schedules-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  max-width: 600px;
}

.schedules-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.schedules-page__table {
  height: calc(100vh - 331px);
}

.schedules-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.schedules-page__cell:first-child {
  width: 64px;
  text-align: center;
}

.schedules-page__cell:nth-child(2) {
  width: auto;
}

.schedules-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.schedules-page__row {
  cursor: pointer;
}

.schedules-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.schedules-page__td {
  hyphens: auto;
}

.schedules-page__td_center {
  text-align: center;
}

.schedules-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.schedules-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.schedules-page__button-icon {
  display: flex;
}

.schedules-modal {
  width: 666px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 666px;
  }
}

.schedules-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.schedules-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

:deep(fieldset.schedules-modal__textarea textarea.input-yui-kit__input) {
  height: 110px;
  color: #181818;
}

.schedules-modal__filter {
  width: 100%;
}

.schedules-modal__filters-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.schedules-modal__filter-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.schedules-modal__filter :deep(.base-filter-yui-kit) {
  width: 100%;
}

.schedules-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
