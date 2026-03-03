<template>
  <BasePage class="main-dive operation-teh-page" data-testid="OperationTeh">
    <template #title>
      {{ $tt('views.settings.technologicalProcessOperations') }}
    </template>

    <template #default>
      <div
        class="operation-teh-page__content"
        data-testid="OperationTeh-Content"
      >
        <YTableNew
          class="operation-teh-page__table"
          data-testid="OperationTeh-Content-Table"
          :is-show-vertical-scroll="true"
        >
          <template #colspan>
            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-1"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-2"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-3"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-4"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-5"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-6"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-7"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-8"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-9"
            />
          </template>

          <template #head>
            <YHeadTableRowNew
              class="operation-teh-page__head-row"
              data-testid="OperationTeh-Content-Table-HeadRow-1"
            >
              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-1"
                rowspan="2"
              >
                №</YTableTh
              >

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-2"
                rowspan="2"
              >
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.nameOperation'
                  )
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                colspan="3"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-3"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.accounting')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                colspan="4"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-4"
              >
                {{ $tt('technologicalProcessOperations.table.headers.others') }}
              </YTableTh>
            </YHeadTableRowNew>

            <YHeadTableRowNew
              class="operation-teh-page__head-row"
              data-testid="OperationTeh-Content-Table-HeadRow-2"
            >
              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-1"
              >
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.preparatory'
                  )
                }}</YTableTh
              >

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-2"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.auxiliary')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-3"
              >
                {{ $tt('technologicalProcessOperations.table.headers.main') }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-4"
              >
                {{ $tt('technologicalProcessOperations.table.headers.CHPU') }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-5"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.cutCicrle')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-6"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.cutList')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-7"
              >
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.responsible'
                  )
                }}
              </YTableTh>
            </YHeadTableRowNew>
          </template>

          <template #body>
            <YTableRowNew
              v-for="(operation, idx) in computedOptions"
              :key="idx"
              class="operation-teh-page__row"
              :class="getRowClass(operation.id)"
              :data-testid="`OperationTeh-Content-Table-Row-${idx}`"
              @click="selectOperation(operation.id)"
            >
              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-1`"
              >
                <div
                  class="operation-teh-page__td-wrapper"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-1-wrapper`"
                >
                  {{ idx + 1 }}
                </div>
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-2`"
              >
                {{ operation.name }}
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-3`"
              >
                <div
                  class="operation-teh-page__td-wrapper"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-3-wrapper`"
                >
                  <YCheckbox
                    v-model="operation.preparatory"
                    class="operation-teh-page__checkbox"
                    disabled
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-3-checkbox`"
                  />
                </div>
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-4`"
              >
                <div
                  class="operation-teh-page__td-wrapper"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-4-wrapper`"
                >
                  <YCheckbox
                    v-model="operation.auxiliary"
                    class="operation-teh-page__checkbox"
                    disabled
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-4-checkbox`"
                  />
                </div>
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-5`"
              >
                <div
                  class="operation-teh-page__td-wrapper"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-5-wrapper`"
                >
                  <YCheckbox
                    v-model="operation.main"
                    class="operation-teh-page__checkbox"
                    disabled
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-5-checkbox`"
                  />
                </div>
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-6`"
              >
                <div
                  class="operation-teh-page__td-wrapper"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-6-wrapper`"
                >
                  <YCheckbox
                    v-model="operation.CNC"
                    class="operation-teh-page__checkbox"
                    disabled
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-6-checkbox`"
                  />
                </div>
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-7`"
              >
                <div
                  class="operation-teh-page__td-wrapper"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-7-wrapper`"
                >
                  <YRadio
                    v-model="operation.cut"
                    disabled
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-7-radio`"
                    :name="`patametr-${operation.name}`"
                    :value="OperationTehCutType.square"
                  />
                </div>
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-8`"
              >
                <div
                  class="operation-teh-page__td-wrapper"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-8-wrapper`"
                >
                  <YRadio
                    v-model="operation.cut"
                    disabled
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-8-radio`"
                    :name="`patametr-${operation.name}`"
                    :value="OperationTehCutType.list"
                  />
                </div>
              </YTableTd>

              <YTableTd
                class="operation-teh-page__td"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-9`"
              >
                <div
                  class="operation-teh-page__badges"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-9-badges`"
                >
                  <YBadges
                    v-for="(login, idy) in returnUsersLogin(operation.usersId)"
                    :key="idy"
                    type="blue"
                    disabled
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-9-badges-${idy}`"
                    :text="login"
                  />
                </div>
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>

        <div
          class="operation-teh-page__buttons"
          data-testid="OperationTeh-Content-Buttons"
        >
          <YButton
            class="operation-teh-page__button"
            data-testid="OperationTeh-Content-Buttons-Button-1"
            size="small"
            @click="showCreate"
          >
            <template #left-icon>
              <YIcon
                class="operation-teh-page__icon"
                data-testid="OperationTeh-Content-Buttons-Button-1-Icon"
                name="plus16"
                :height="16"
                :width="16"
              />
            </template>

            <template #default>Создать</template>
          </YButton>

          <YButton
            class="operation-teh-page__button"
            data-testid="OperationTeh-Content-Buttons-Button-2"
            size="small"
            :disabled="!isChoosenOperation"
            @click="showEdit"
          >
            <template #left-icon>
              <YIcon
                class="operation-teh-page__icon"
                data-testid="OperationTeh-Content-Buttons-Button-2-Icon"
                name="editing"
                size="small"
                :height="16"
                :width="16"
              />
            </template>

            <template #default>Редактировать</template>
          </YButton>

          <YButton
            class="operation-teh-page__button"
            data-testid="OperationTeh-Content-Buttons-Button-3"
            size="small"
            :disabled="!isChoosenOperation"
            @click="showConfirm"
          >
            <template #left-icon>
              <YIcon
                class="operation-teh-page__icon"
                data-testid="OperationTeh-Content-Buttons-Button-3-Icon"
                name="archive"
                size="small"
                :height="16"
                :width="16"
              />
            </template>

            <template #default>Архив</template>
          </YButton>
        </div>
      </div>

      <ModalOperationTeh
        :open="state.isShowModal"
        :type-entity="state.typeEntity"
        :type-operation="state.currentOperation"
        :users="state.getUsers"
        @unmount-close="handleClose"
        @unmount-save="handleSave"
      >
        {{ state.titleModal }}
      </ModalOperationTeh>

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="handleClose"
        @unmount-confirm="handleDelete"
      >
        Вы уверены, что хотите перенести в архив “{{
          state.currentOperation.name || ''
        }}”?
        <br />
        <br />
        (Все операции связанные с этим Типом отвяжутся от Технологических
        процессов)
      </ModalConfirm>
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, toRaw } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useUsersStore } from '@/stores/users';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalOperationTeh from '@/components/OperationTeh/ModalOperationTeh.vue';
import { IUser } from '@/stores/interfaces/users';
import {
  OperationTehCutType,
  OperationTehTypeEntity
} from '@/views/Settings/enum';
import { IOperationTehOption } from '@/views/Settings/interface';
import { IModalOperationTehForm } from '@/components/OperationTeh/interface';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const authStore = useAuthStore();
const state = reactive({
  operations: [],
  isCreate: false,

  selected: null,
  span: null,
  loader: false,

  optionsUsers: [] as IUser[],

  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'operations', true)
  ),
  isShowModal: false,
  isShowConfirm: false,
  titleModal: '',
  currentOperation: null,
  typeEntity: OperationTehTypeEntity.create
});

const isChoosenOperation = computed(() => Boolean(state.currentOperation));
const computedOptions = computed((): IOperationTehOption[] =>
  state.operations.map(operation => {
    const cut: OperationTehCutType | null = operation.list
      ? OperationTehCutType.list
      : operation.square
        ? OperationTehCutType.square
        : null;

    return {
      id: operation.id,
      auxiliary: operation.helperTime,
      CNC: operation.cpu,
      cut: cut,
      main: operation.mainTime,
      name: operation.name,
      preparatory: operation.preTime,
      usersId: operation?.users?.map(user => user.id) || [],
      metaloworking: operation.metaloworking,
      assembly: operation.assembly,
      sclad: operation.sclad,
      equipmentIds: operation.equipmentIds || undefined,
      helperTimeMinute: operation.helperTime,
      preTimeMinute: operation.preTime
    };
  })
);

const closeModal = (): void => {
  state.isShowModal = false;
  state.isShowConfirm = false;
};

const showModal = (): void => {
  state.isShowModal = true;
};

const showCreate = (): void => {
  state.currentOperation = null;
  state.titleModal = 'Создание типа операции';
  state.typeEntity = OperationTehTypeEntity.create;
  state.currentOperation = null;
  showModal();
};

const showEdit = (): void => {
  state.titleModal = 'Редактирование типа операции';
  state.typeEntity = OperationTehTypeEntity.edit;
  showModal();
};

const showConfirm = (): void => {
  state.isShowConfirm = true;
};

const returnUsersLogin = (users: number[]): string[] => {
  const cloned = structuredClone(toRaw(state.getUsers));
  const names = cloned
    .filter(item => users.some(user => user === item.id))
    .map(item => item.login);
  return names;
};

const getRowClass = (id: number): string => {
  if (id === state.currentOperation?.id)
    return 'operation-teh-page__row_active';
  return '';
};

const selectOperation = (id: number): void => {
  const operation = state.operations.find(operation => operation.id === id);
  state.currentOperation = operation || null;
};

const handleClose = (): void => {
  state.currentOperation = null;
  closeModal();
};

const handleSave = async (form: IModalOperationTehForm): Promise<void> => {
  if (state.hasAcess) {
    state.loader = true;
    if (state.typeEntity === OperationTehTypeEntity.create) {
      await createTypeOperation(form);
    } else if (state.typeEntity === OperationTehTypeEntity.edit) {
      await editTypeOperation(form);
    }

    await setTypeOperation();

    if (state.currentOperation) {
      selectOperation(state.currentOperation.id);
    }

    state.loader = false;
    closeModal();
  }
};

const handleDelete = async (): Promise<void> => {
  if (state.hasAcess) {
    state.loader = true;
    if (state.currentOperation) {
      state.operations = state.operations.filter(
        operation => operation?.id !== state.currentOperation.id
      );
      await operationStore.deleteTypeOperation(state.currentOperation.id);

      state.currentOperation = null;
    }
    state.loader = false;
    closeModal();
  }
};

const createTypeOperation = async (
  form: IModalOperationTehForm
): Promise<void> => {
  showMessage('', 'Тип операции создан успешно', 's');
  await operationStore.createTypeOperation({
    cpu: form.CNC,
    helperTime: form.auxiliary,
    mainTime: form.main,
    preTime: form.preparatory,
    list: form.cut === OperationTehCutType.list,
    square: form.cut === OperationTehCutType.square,
    name: form.name,
    users: form.usersId.map(id => Number(id)),
    metaloworking: form.metaloworking,
    assembly: form.assembly,
    sclad: form.sclad,
    preTimeMinute: +form.preTimeMinute,
    helperTimeMinute: +form.helperTimeMinute,
    equipmentIds: form.equipmentIds
  });
};

const editTypeOperation = async (
  form: IModalOperationTehForm
): Promise<void> => {
  showMessage('', 'Тип операции обновлен успешно', 's');
  await operationStore.updateTypeOperation({
    id: state.currentOperation.id,
    cpu: form.CNC,
    helperTime: form.auxiliary,
    mainTime: form.main,
    preTime: form.preparatory,
    list: form.cut === OperationTehCutType.list,
    square: form.cut === OperationTehCutType.square,
    name: form.name,
    users: form.usersId.map(id => Number(id)),
    metaloworking: form.metaloworking,
    assembly: form.assembly,
    sclad: form.sclad,
    preTimeMinute: +form.preTimeMinute,
    helperTimeMinute: +form.helperTimeMinute,
    equipmentIds: form.equipmentIds
  });
};

const setTypeOperation = async (): Promise<void> => {
  await operationStore.getAllTypeOperations(false);
  if (state.getTypeOperations) state.operations = state.getTypeOperations;
};

onMounted(async () => {
  state.loader = true;
  await Promise.all([
    usersStore.getAllUsers({ light: true, checkedCache: false }),
    setTypeOperation()
  ]);

  state.loader = false;
});
</script>

<style scoped>
.operation-teh-page {
  --base-page-font-size: 16px;
  --table-body-max-height: calc(100vh - 332px);
}

.operation-teh-page__table {
  padding: 12px;
  padding-right: 3px;
  height: calc(100vh - 232px);
}

.operation-teh-page__head-row:nth-child(1) .operation-teh-page__th:nth-child(1),
.operation-teh-page__head-row:nth-child(1)
  .operation-teh-page__th:nth-child(2) {
  border-bottom: 1px solid var(--border-color);
}

.operation-teh-page__head-row:nth-child(1) .operation-teh-page__th {
  --th-vertical-padding: 11px;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th {
  color: var(--primary-color);
  --th-horizontal-padding: 7px;
  --th-vertical-padding: 10px;
  line-height: 100%;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:first-child {
  border-left: 1px solid var(--border-color);
}
.operation-teh-page__row {
  cursor: pointer;
}

.operation-teh-page__col:nth-child(1) {
  width: 68px;
}

.operation-teh-page__col:nth-child(2) {
  width: 693px;
}

.operation-teh-page__col:nth-child(3) {
  width: 153px;
}

.operation-teh-page__col:nth-child(4) {
  width: 143px;
}

.operation-teh-page__col:nth-child(5) {
  width: 86px;
}

.operation-teh-page__col:nth-child(6) {
  width: 70px;
}

.operation-teh-page__col:nth-child(7) {
  width: 106px;
}
.operation-teh-page__col:nth-child(8) {
  width: 85px;
}

.operation-teh-page__col:nth-child(9) {
  width: 220px;
}

.operation-teh-page__row:hover,
.operation-teh-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.operation-teh-page__td {
  line-height: 1em;
  --td-vertical-padding: 10px;
}

.operation-teh-page__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.operation-teh-page__td-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
}

.operation-teh-page__td-wrapper::after {
  position: absolute;
  content: '';
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

:deep(.operation-teh-page__td-wrapper input.checkbox-yui-kit),
:deep(.operation-teh-page__td-wrapper input.radio) {
  cursor: pointer;
}

:deep(.operation-teh-page__td-wrapper input.radio::after) {
  left: 51%;
  top: 51%;
}

:deep(
    .operation-teh-page__td:nth-child(7)
      .operation-teh-page__td-wrapper
      input.radio::after
  ) {
  left: 50%;
}

.operation-teh-page__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.operation-teh-page__buttons {
  height: 40px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.operation-teh-page .operation-teh-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

:deep(.operation-teh-page__checkbox.checkbox-yui-kit_medium) {
  --size: 16px;
}

.operation-teh-page__icon {
  height: 19px;
  display: flex;
}
</style>
