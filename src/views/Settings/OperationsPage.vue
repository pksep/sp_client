<template>
  <BasePage class="operations-page" data-testid="OperationsPage">
    <template #title>Действия</template>

    <template #default>
      <div class="operations-page__content">
        <div class="operations-page__column">
          <div class="operations-page__list-wrapper">
            <YTableNew
              class="operations-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="operations-page__head-row">
                  <YTableTh class="operations-page__th operations-page__cell">
                    №
                  </YTableTh>

                  <YTableTh class="operations-page__th operations-page__cell">
                    Название
                  </YTableTh>

                  <YTableTh class="operations-page__th operations-page__cell">
                    Описание
                  </YTableTh>

                  <YTableTh class="operations-page__th operations-page__cell">
                    Тип датчика
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="searchQuery"
                  class="operations-page__search"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="onSearch"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(op, index) in filteredOperations"
                  :key="op.id"
                  class="operations-page__row"
                  :class="{
                    'operations-page__row_active': selectedOperationId === op.id
                  }"
                  :data-testid="`OperationsPage-Row-${op.id}`"
                  @click="selectOperation(op.id)"
                >
                  <YTableTd class="operations-page__td operations-page__cell">
                    {{ index + 1 }}
                  </YTableTd>

                  <YTableTd class="operations-page__td operations-page__cell">
                    {{ op.name }}
                  </YTableTd>

                  <YTableTd class="operations-page__td operations-page__cell">
                    {{ op.description }}
                  </YTableTd>

                  <YTableTd class="operations-page__td operations-page__cell">
                    <div class="operations-page__badge-wrapper">
                      <YTooltip
                        position="top-center"
                        type="white"
                        :hint="getSensorFullName(op.sensorTypeCode)"
                      >
                        <YBadges
                          class="operations-page__badge"
                          disabled="disabled"
                          type="contrast-blue"
                          :text="op.sensorTypeCode"
                        />
                      </YTooltip>
                    </div>
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <!-- Кнопки -->
          <div class="operations-page__buttons">
            <YButton
              class="operations-page__button"
              data-testid="OperationsPage-CreateBtn"
              size="small"
              @click="handleCreate"
            >
              <template #left-icon>
                <YIcon
                  class="operations-page__button-icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Создать </template>
            </YButton>

            <YButton
              class="operations-page__button"
              data-testid="OperationsPage-EditBtn"
              size="small"
              :disabled="!selectedOperationId"
              @click="handleEdit"
            >
              <template #left-icon>
                <YIcon name="editing" :height="16" :width="16" />
              </template>

              <template #default> Редактировать</template>
            </YButton>

            <YButton
              class="operations-page__button"
              data-testid="OperationsPage-DeleteBtn"
              size="small"
              :disabled="!selectedOperationId"
              @click="handleDelete"
            >
              <template #left-icon>
                <YIcon name="archive" :height="16" :width="16" />
              </template>

              <template #default> Удалить</template>
            </YButton>
          </div>
        </div>
      </div>

      <!-- ══════════ Модальное окно создания / редактирования ══════════ -->
      <ModalRight
        v-if="modalState.open"
        class="operations-modal"
        :open="modalState.open"
        @unmount-close="closeModal"
      >
        <template #title>
          {{
            modalState.mode === 'create'
              ? 'Создание действия'
              : 'Редактирование действия'
          }}
        </template>

        <template #default>
          <!-- Название -->
          <div class="operations-modal__field">
            <div class="operations-modal__label">Название</div>
            <YInput
              v-model="modalState.form.name"
              class="minor"
              data-testid="OperationsModal-Name"
              placeholder="Введите название"
            />
          </div>

          <!-- Описание -->
          <div class="operations-modal__field">
            <div class="operations-modal__label">Описание</div>
            <YTextarea
              v-model="modalState.form.description"
              class="operations-modal__textarea"
              data-testid="OperationsModal-Description"
              placeholder="Введите описание"
              type="minor"
            />
          </div>

          <!-- Датчик -->
          <div class="operations-modal__field">
            <YBaseFilter
              :key="modalState.filterKey"
              data-testid="OperationsModal-Sensor"
              default-option="Не выбран"
              title="Датчик:"
              :model-value="modalState.form.sensorTypeCode"
              :options="sensorOptions"
              @change="onSensorChange"
            />
          </div>
        </template>

        <template #bottom>
          <div class="operations-modal__buttons">
            <YButton
              data-testid="OperationsModal-Cancel"
              type="outline"
              @click="closeModal"
            >
              Отменить
            </YButton>

            <YButton data-testid="OperationsModal-Save" @click="saveOperation">
              Сохранить
            </YButton>
          </div>
        </template>
      </ModalRight>

      <!-- ══════════ Подтверждение удаления ══════════ -->
      <ModalConfirm
        :open="isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="confirmDelete"
      >
        <template #title>Удалить действие</template>
        Вы уверены, что хотите удалить действие?
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalRight from '@/UI/ModalRight.vue';

defineOptions({ name: 'OperationsPage' });

// ─── Типы датчиков (константа) ─────────────────────────────────────────────
const SENSOR_TYPES: Record<string, string> = {
  ДД: 'Датчик давления',
  ДТ: 'Датчик температуры',
  ДП: 'Датчик положения',
  ДС: 'Датчик скорости',
  ДУ: 'Датчик уровня',
  ДР: 'Датчик расхода'
};

const getSensorFullName = (code: string): string => SENSOR_TYPES[code] || code;

const sensorOptions = computed(() =>
  Object.entries(SENSOR_TYPES).map(([key, value]) => ({
    key,
    value: `${key} — ${value}`
  }))
);

// ─── Интерфейс ─────────────────────────────────────────────────────────────
interface IOperation {
  id: number;
  name: string;
  description: string;
  sensorTypeCode: string;
  sensorName: string;
}

/** Осознанные моковые данные — позже будут с сервера */
const mockOperations: IOperation[] = [
  {
    id: 1,
    name: 'Поднятие штока',
    description: 'Выдвижение основного штока пресса',
    sensorTypeCode: 'ДП',
    sensorName: 'Датчик положения штока'
  },
  {
    id: 2,
    name: 'Опускание штока',
    description: 'Возврат штока в исходное положение',
    sensorTypeCode: 'ДП',
    sensorName: 'Датчик положения штока'
  },
  {
    id: 3,
    name: 'Нагнетание давления',
    description: 'Повышение давления в гидросистеме',
    sensorTypeCode: 'ДД',
    sensorName: 'Датчик давления гидравлики'
  },
  {
    id: 4,
    name: 'Сброс давления',
    description: 'Плавное снижение давления до нуля',
    sensorTypeCode: 'ДД',
    sensorName: 'Датчик давления в сети'
  },
  {
    id: 5,
    name: 'Подогрев пресс-формы',
    description: 'Нагрев пресс-формы до рабочей температуры',
    sensorTypeCode: 'ДТ',
    sensorName: 'Термопара пресс-формы'
  },
  {
    id: 6,
    name: 'Охлаждение заготовки',
    description: 'Контроль охлаждения детали после формовки',
    sensorTypeCode: 'ДТ',
    sensorName: 'Термопара охлаждения'
  },
  {
    id: 7,
    name: 'Подача масла',
    description: 'Включение подачи гидравлического масла',
    sensorTypeCode: 'ДР',
    sensorName: 'Расходомер масла'
  },
  {
    id: 8,
    name: 'Контроль уровня масла',
    description: 'Проверка уровня масла в баке',
    sensorTypeCode: 'ДУ',
    sensorName: 'Датчик уровня бака'
  },
  {
    id: 9,
    name: 'Быстрый ход вниз',
    description: 'Ускоренное перемещение траверсы вниз',
    sensorTypeCode: 'ДС',
    sensorName: 'Энкодер скорости траверсы'
  },
  {
    id: 10,
    name: 'Рабочий ход',
    description: 'Прессование заготовки с контролем усилия',
    sensorTypeCode: 'ДД',
    sensorName: 'Датчик давления поршневой полости'
  },
  {
    id: 11,
    name: 'Поднятие ванны',
    description: 'Подъём ванны закалки к рабочей зоне',
    sensorTypeCode: 'ДП',
    sensorName: 'Датчик положения ванны'
  },
  {
    id: 12,
    name: 'Опускание ванны',
    description: 'Возврат ванны закалки в нижнее положение',
    sensorTypeCode: 'ДП',
    sensorName: 'Датчик положения ванны'
  },
  {
    id: 13,
    name: 'Выдержка под давлением',
    description: 'Удержание давления в течение заданного времени',
    sensorTypeCode: 'ДД',
    sensorName: 'Датчик давления штоковой полости'
  },
  {
    id: 14,
    name: 'Контроль температуры масла',
    description: 'Мониторинг температуры рабочей жидкости',
    sensorTypeCode: 'ДТ',
    sensorName: 'Термодатчик маслобака'
  },
  {
    id: 15,
    name: 'Регулировка клапана воздуха',
    description: 'Установка давления воздуха регулирующим клапаном',
    sensorTypeCode: 'ДД',
    sensorName: 'Датчик воздуха рег. клапан'
  }
];

const operations = ref<IOperation[]>([...mockOperations]);
const searchQuery = ref('');
const searchStr = ref('');
const selectedOperationId = ref<number | null>(null);

const filteredOperations = computed(() => {
  const q = searchStr.value.trim().toLowerCase();
  if (!q) return operations.value;
  return operations.value.filter(op => op.name.toLowerCase().includes(q));
});

const onSearch = (value: string) => {
  searchStr.value = value;
};

const selectOperation = (id: number) => {
  selectedOperationId.value = selectedOperationId.value === id ? null : id;
};

// ─── Модальное окно ────────────────────────────────────────────────────────
const modalState = reactive<{
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  filterKey: number;
  form: {
    name: string;
    description: string;
    sensorTypeCode: string;
  };
}>({
  open: false,
  mode: 'create',
  editId: null,
  filterKey: 0,
  form: {
    name: '',
    description: '',
    sensorTypeCode: ''
  }
});

const resetForm = () => {
  modalState.form.name = '';
  modalState.form.description = '';
  modalState.form.sensorTypeCode = '';
  modalState.filterKey++;
};

const handleCreate = () => {
  modalState.mode = 'create';
  modalState.editId = null;
  resetForm();
  modalState.open = true;
};

const handleEdit = () => {
  if (!selectedOperationId.value) return;
  const op = operations.value.find(o => o.id === selectedOperationId.value);
  if (!op) return;

  modalState.mode = 'edit';
  modalState.editId = op.id;
  modalState.form.name = op.name;
  modalState.form.description = op.description;
  modalState.form.sensorTypeCode = op.sensorTypeCode;
  modalState.filterKey++;
  modalState.open = true;
};

const closeModal = () => {
  modalState.open = false;
};

const onSensorChange = (value: string | string[]) => {
  const code = Array.isArray(value) ? value[0] : value;
  modalState.form.sensorTypeCode = code || '';
};

const saveOperation = () => {
  if (!modalState.form.name.trim()) return;

  if (modalState.mode === 'create') {
    const maxId = operations.value.reduce((max, op) => Math.max(max, op.id), 0);
    operations.value.push({
      id: maxId + 1,
      name: modalState.form.name,
      description: modalState.form.description,
      sensorTypeCode: modalState.form.sensorTypeCode || 'ДД',
      sensorName: getSensorFullName(modalState.form.sensorTypeCode || 'ДД')
    });
  } else if (modalState.mode === 'edit' && modalState.editId) {
    const op = operations.value.find(o => o.id === modalState.editId);
    if (op) {
      op.name = modalState.form.name;
      op.description = modalState.form.description;
      op.sensorTypeCode = modalState.form.sensorTypeCode || op.sensorTypeCode;
      op.sensorName = getSensorFullName(op.sensorTypeCode);
    }
  }

  closeModal();
};

const isShowConfirm = ref(false);

const handleDelete = () => {
  if (!selectedOperationId.value) return;
  isShowConfirm.value = true;
};

const hideConfirm = () => {
  isShowConfirm.value = false;
};

const confirmDelete = () => {
  if (!selectedOperationId.value) return;
  operations.value = operations.value.filter(
    op => op.id !== selectedOperationId.value
  );
  selectedOperationId.value = null;
  isShowConfirm.value = false;
};
</script>

<style scoped>
.operations-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.operations-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
}

.operations-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.operations-page__table {
  height: calc(100vh - 290px);
}

.operations-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.operations-page__cell:first-child {
  width: 56px;
}

.operations-page__cell:nth-child(2) {
  width: 25%;
}

.operations-page__cell:nth-child(3) {
  width: auto;
}

.operations-page__cell:nth-child(4) {
  width: 14%;
}

.operations-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.operations-page__row {
  cursor: pointer;
}

.operations-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.operations-page__td {
  hyphens: auto;
}

.operations-page__badge-wrapper {
  display: flex;
  justify-content: center;
}

.operations-page__badge {
  cursor: default;
}

/* ══════════════════════════ BUTTONS ════════════════════════════════════════ */
.operations-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.operations-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.operations-page__button-icon {
  display: flex;
}

/* ══════════════════════════ MODAL ══════════════════════════════════════ */
.operations-modal {
  width: 666px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 666px;
  }
}
.operations-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.operations-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

:deep(fieldset.operations-modal__textarea textarea.input-yui-kit__input) {
  height: 110px;
  color: #181818;
}

.operations-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
