<template>
  <ModalRight
    class="modal-tech-process"
    :data-tesid="props.dataTestid"
    :loader="state.loader"
    :open="props.open"
    @unmount-close="closeModal"
  >
    <h3
      class="modal-tech-process__title"
      :data-testid="`${props.dataTestid}-Heading`"
    >
      Технологический процесс
    </h3>
    <section
      class="modal-tech-process__table"
      :data-testid="`${props.dataTestid}-Table-Section`"
    >
      <div
        class="table-yui-kit__border"
        :data-testid="`${props.dataTestid}-Table-Wrapper`"
      >
        <table
          id="operation-table"
          class="table-yui-kit"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <thead :data-testid="`${props.dataTestid}-Table-Thead`">
            <tr
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <th
                class="table-yui-kit__th colored"
                width="5%"
                :data-testid="`${props.dataTestid}-Thead-DragAndDrop`"
              ></th>
              <th
                class="table-yui-kit__th colored"
                width="5%"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                №
              </th>
              <th
                class="table-yui-kit__th colored"
                width="20%"
                :data-testid="`${props.dataTestid}-Thead-NameOperation`"
              >
                Наименование операции
              </th>
              <th
                class="table-yui-kit__th colored"
                width="15%"
                :data-testid="`${props.dataTestid}-Thead-PreTime`"
              >
                Подготовительное время, н.м.
              </th>
              <th
                class="table-yui-kit__th colored"
                width="15%"
                :data-testid="`${props.dataTestid}-Thead-HelperTime`"
              >
                Вспомогательное время, н.м.
              </th>
              <th
                class="table-yui-kit__th colored"
                width="15%"
                :data-testid="`${props.dataTestid}-Thead-MainTime`"
              >
                Основное время, н.м.
              </th>
              <th
                class="table-yui-kit__th colored"
                width="15%"
                :data-testid="`${props.dataTestid}-Thead-RequiredEquipment`"
              >
                Требуемое оборудование
              </th>
              <th
                class="table-yui-kit__th colored"
                width="15%"
                :data-testid="`${props.dataTestid}-Thead-RequiredInstrument`"
              >
                Требуемый инструмент
              </th>
              <th
                class="table-yui-kit__th colored"
                width="10%"
                :data-testid="`${props.dataTestid}-Thead-InstrumentOsn`"
              >
                Оснастка
              </th>
              <th
                class="table-yui-kit__th colored"
                width="15%"
                :data-testid="`${props.dataTestid}-Thead-InstrumentMer`"
              >
                Мерительный инструмент
              </th>
            </tr>
          </thead>

          <Draggable
            class="table-yui-kit__body"
            group="operations"
            handle=".drag-handle_active"
            item-key="id"
            tag="tbody"
            :data-testid="`${props.dataTestid}-Tbody`"
            :list="state.operations"
            :move="checkMove"
          >
            <template #item="{ element: operation, index: inx }">
              <tr
                :class="[
                  'table-yui-kit__tr',
                  { active: state.selectedOperation?.id === operation.id }
                ]"
                :data-testid="`${props.dataTestid}-Tbody-TableRow${operation.id}`"
                @click="() => handleSelect(operation)"
              >
                <td
                  class="table-yui-kit__td table-yui-kit__td_no-eclipse table-yui-kit__td-center drag-handle"
                  :class="{
                    'drag-handle_active': state.isCanUpdatedTechProcess
                  }"
                  :data-testid="`${props.dataTestid}-Tbody-DragAndDrop${operation.id}`"
                >
                  <YIcon color="var(--text-light-color)" name="move" />
                </td>
                <td
                  class="table-yui-kit__td table-yui-kit__td-center"
                  :data-testid="`${props.dataTestid}-Tbody-Number${operation.id}`"
                >
                  {{ inx + 1 }}
                </td>
                <td
                  class="table-yui-kit__td"
                  :data-testid="`${props.dataTestid}-Tbody-NameOperation${operation.id}`"
                >
                  {{ operation.full_name }}
                </td>
                <td
                  class="table-yui-kit__td table-yui-kit__td-center"
                  :data-testid="`${props.dataTestid}-Tbody-PreTime${operation.id}`"
                >
                  {{ operation.preTime }}
                </td>
                <td
                  class="table-yui-kit__td table-yui-kit__td-center"
                  :data-testid="`${props.dataTestid}-Tbody-HelperTime${operation.id}`"
                >
                  {{ operation.helperTime }}
                </td>
                <td
                  class="table-yui-kit__td table-yui-kit__td-center"
                  :data-testid="`${props.dataTestid}-Tbody-MainTime${operation.id}`"
                >
                  {{ operation.mainTime }}
                </td>
                <td
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-RequiredEquipment${operation.id}`"
                >
                  <div
                    v-if="operation.eqList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-RequiredEquipment-List${operation.id}`"
                  >
                    <p
                      v-for="attachment in JSON.parse(operation.eqList)"
                      :key="attachment.id"
                      class="attachment_link"
                      :data-testid="`${props.dataTestid}-RequiredEquipment${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.equipment
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
                <td
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-RequiredInstrument`"
                >
                  <div
                    v-if="operation.instrumentList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-RequiredInstrument${operation.id}-List`"
                  >
                    <p
                      v-for="attachment in JSON.parse(operation.instrumentList)"
                      :key="attachment.id"
                      class="attachment_link"
                      :data-testid="`${props.dataTestid}-RequiredEquipment${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
                <td
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-InstrumentOsn${operation.id}`"
                >
                  <div
                    v-if="operation.instrumentOsnList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-InstrumentOsn${operation.id}-List`"
                  >
                    <p
                      v-for="attachment in JSON.parse(
                        operation.instrumentOsnList
                      )"
                      :key="attachment.id"
                      class="attachment_link"
                      :data-testid="`${props.dataTestid}-InstrumentOsn${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
                <td
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-InstrumentMer${operation.id}`"
                >
                  <div
                    v-if="operation.instrumentMerList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-InstrumentMer${operation.id}-List`"
                  >
                    <p
                      v-for="attachment in JSON.parse(
                        operation.instrumentMerList
                      )"
                      :key="attachment.id"
                      :data-testid="`${props.dataTestid}-InstrumentMer${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
              </tr>
            </template>
          </Draggable>
        </table>
      </div>

      <div
        class="modal-tech-process__table-btns"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-ButtonCreate`"
          :disabled="!state.isCanUpdatedTechProcess"
          @click="openCreateInformation"
        >
          <template #left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Добавить операцию
        </YButton>

        <YButton
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-ButtonUpdate`"
          :disabled="!state.selectedOperation?.id"
          @click="openUpdateInformation"
        >
          <template #left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>

        <YButton
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-ButtonUpdate`"
          :disabled="
            !state.selectedOperation?.id ||
            !state.isCanUpdatedTechProcess ||
            (state.selectedOperation?.idx === 1 &&
              props.entityType !== IzdType.detal)
          "
          @click="state.banDialogOpen = true"
        >
          <template #left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>

      <div
        v-if="!state.isCanUpdatedTechProcess"
        class="modal-tech-process__attention"
      >
        Вы не можете менять технологический процесс, если
        {{ nameEntity }} находится в ПЗ
      </div>
    </section>

    <section
      class="modal-tech-process__documents"
      :data-testid="`${props.dataTestid}-Documents-Section`"
    >
      <div
        v-if="state.documents?.length"
        class="modal-tech-process__documents-media"
        :data-testid="`${props.dataTestid}-Documents-Media`"
      >
        <h4
          class="modal-tech-process__heading"
          :data-testid="`${props.dataTestid}-Media-Title`"
        >
          Медиа файлы
        </h4>
        <AttachFileComponent
          v-model="state.documents"
          :data-testid="`${props.dataTestid}-AttachFile`"
        />
      </div>
      <div
        class="modal-tech-process__textarea"
        :data-testid="`${props.dataTestid}-Textarea`"
      >
        <h4
          class="modal-tech-process__heading"
          :data-testid="`${props.dataTestid}-Textarea-Title`"
        >
          Описание / примечание
        </h4>
        <YTextarea
          v-model="state.description"
          class="initial"
          maxlength="250"
          placeholder="Введите примечание"
          :data-testid="`${props.dataTestid}-Textarea`"
        />
        <YButton
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonHistory`"
          @click="openHistory"
          >История изменений</YButton
        >
      </div>
    </section>

    <template #bottom>
      <div
        class="modal-tech-process__section-btns"
        :data-testid="`${props.dataTestid}-Section-Buttons`"
      >
        <div class="modal-tech-process__btns-section"></div>

        <div class="modal-tech-process__btns-section">
          <YButton
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            v-if="state.hasAcess"
            :data-testid="`${props.dataTestid}-Button-Save`"
            @click="saveTechProcess"
          >
            Сохранить
          </YButton>
        </div>

        <div class="modal-tech-process__btns-section">
          <YButton
            class="print-button"
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Print`"
            @click="printPage"
          >
            <template #left-icon>
              <YIcon height="16" name="printer" width="16" />
            </template>

            <template #default> Печать </template>
          </YButton>
        </div>
      </div>
    </template>

    <ModalInstrumentInformation
      :id="state.showItemId"
      :data-testid="`${props.dataTestid}-ModalInstrumentInformation`"
      :open="state.isShowInstrumentInformation"
      @unmount-close="unmountCloseModal"
    />

    <ModalInformation
      v-if="
        !!state.showItemId && state.showItemType === ActionEntityTypes.equipment
      "
      :id="state.showItemId"
      :data-testid="`${props.dataTestid}-ModalInformation`"
      @unmount="unmountCloseModal"
    />

    <ModalAddOperation
      :data-testid="`${props.dataTestid}-ModalAddOperation`"
      :entity-type="props.entityType"
      :is-can-update-tech-process="state.isCanUpdatedTechProcess"
      :open="state.operationShow"
      :operation="state.selectedOperation"
      :tech-process-id="techProcessId"
      @unmount-close="unmountCloseModal"
      @unmount-save="unmountSaveOperation"
    />

    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="props.techProcessId"
      :name="[]"
      :open="state.historyShow"
      :type="ActionEntityTypes.tech_process"
      @unmount-close="unmountCloseModal"
    />

    <ModalConfirm
      :open="state.banDialogOpen"
      @unmount-close="unmountCloseModal"
      @unmount-confirm="banned"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести в архив “{{
          state.selectedOperation?.full_name
        }}”?
      </template>
    </ModalConfirm>

    <ModalConfirm
      :open="state.isShowConfirm"
      @unmount-close="unmountCloseModal"
      @unmount-confirm="unmountConfirmClose"
      @unmount-end-animation="unmountEndAnimationConfirm"
    >
      Изменения не будут применены, продолжить?
    </ModalConfirm>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /detal/add База деталей - Добавить деталь
 * [DiscoveryConditions]:
 * Кликнул на кнопок Технологический процесс
 */

import { showMessage } from '@/utils/';
import { isEmpty, isEqual } from 'lodash';
import {
  ActionEntityTypes,
  IzdType,
  ModelOperation,
  ModelTechProcess
} from '@pksep/zod-shared';
import Draggable from 'vuedraggable';
import { computed, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useTechProcess as useTechProcessStore } from '@/stores/techprocess';
import { IModalTechProcessProps } from '@/components/BaseDetal/interfaces/interfaces';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ModalAddOperation from '@/components/BaseDetal/ModalAddOperation.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import print from 'print-js';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalInformation from '@/components/Equipment/ModalInformation';
import { isClientError } from '@pksep/reqi';
import useTechProcess from '@/api/tech-process';
import useOperation from '@/api/operation';
import ModalRight from '@/UI/ModalRight.vue';

type typeOfItem = ActionEntityTypes | null;

const techProcessStore = useTechProcessStore();
const { fetchGetTechProcess } = useTechProcess();
const authStore = useAuthStore();
const operationStore = useOperationStore();
const { fetchBanOperation } = useOperation();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IModalTechProcessProps>(), {
  dataTestid: 'ModalTechProcess'
});

const state = reactive({
  operationShow: false,
  historyShow: false,
  isShowConfirm: false,
  hasAccessToCloseConfirm: false,
  banDialogOpen: false,
  openModal: false,
  isShowInstrumentInformation: false,
  showItemId: null,
  showItemType: null as typeOfItem,
  formData: null,
  selectedOperation: null,
  description: '',
  initialDescription: '',
  documents: props.documents,
  operations: [],
  isCanUpdatedTechProcess: false,
  loader: false,

  getTypeOperations: computed(() => operationStore.getTypeOperations),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const allOperationNewLis = computed(() => operationStore.allOperationNewList);

const nameEntity = computed(() => {
  switch (props.entityType) {
    case IzdType.product:
      return 'изделие';

    case IzdType.cbed:
      return 'сборка';

    case IzdType.detal:
      return 'деталь';

    default:
      return 'изделие';
  }
});

/**
 * Обрабатывает вызов emit внутри modalAddOperation unmount-save
 *
 * Добавляет в список новую операцию или обновляет старую
 * @param operation
 */
const unmountSaveOperation = (operation: ModelOperation): void => {
  // Ищем существующую операцию
  const oldOperation = state.operations.find(
    existOperation => existOperation.id === operation.id
  );

  // Если существует операция, то обновляем
  if (oldOperation) {
    Object.assign(oldOperation, operation);
  } else {
    operationStore.addNewOperationToList(operation);
    // Иначе добавляем в массив
    state.operations.push(operation);
  }
};

/**
 * Закрывает модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowConfirm = false;
  state.isShowInstrumentInformation = false;
  state.historyShow = false;
  state.isShowInstrumentInformation = false;
  state.operationShow = false;
  state.banDialogOpen = false;
  state.showItemId = null;
  state.showItemType = null;
};

const unmountConfirmClose = (): void => {
  state.hasAccessToCloseConfirm = true;
  unmountCloseModal();
};

const unmountEndAnimationConfirm = (): void => {
  if (state.hasAccessToCloseConfirm) emits('close');
  state.hasAccessToCloseConfirm = false;
};

const openItemModal = (id: number, type: ActionEntityTypes) => {
  state.showItemId = id;
  state.showItemType = type;

  if (state.showItemType === ActionEntityTypes.instrument)
    state.isShowInstrumentInformation = true;
};

const handleSelect = (operation: ModelOperation) => {
  state.selectedOperation =
    operation.id === state.selectedOperation?.id ? null : operation;
};

const openCreateInformation = (): void => {
  state.selectedOperation = null;
  state.operationShow = true;
};

const openUpdateInformation = (): void => {
  state.operationShow = true;
};

const openHistory = (): void => {
  state.historyShow = true;
};

const closeModal = () => {
  const arrIdsInitial = allOperationNewLis.value.map(operation => operation.id);
  const newIdsInitial = state.operations.map(operation => operation.id);

  const isChangeOrder = !isEqual(arrIdsInitial, newIdsInitial);
  const isChangeDescription = state.description !== state.initialDescription;

  if (isChangeOrder || isChangeDescription) {
    state.isShowConfirm = true;
    return;
  }

  emits('close');
};

const saveTechProcess = async () => {
  if (isEmpty(state.operations))
    return showMessage(
      '',
      'Добавьте операции чтобы сохранить Тех Процесс',
      'w'
    );

  const res = await createTechProcess();
  if (res) {
    showMessage('', 'Удалось обновить Технологический процесс', 's');
  } else {
    showMessage('', 'Не удалось обновить Технологический процесс', 'e');
  }

  emits('close');
};

const createTechProcess = async (): Promise<ModelTechProcess> => {
  if (!state.formData) state.formData = new FormData();
  state.formData.append('operationList', JSON.stringify(state.operations));

  state.formData.append('description', state.description);

  if (props.techProcessId) state.formData.append('id', props.techProcessId);

  if (props.entityId && props.entityType) {
    state.formData.append('izd_type', props.entityType);
    state.formData.append('izd_id', props.entityId);
  }

  const res = await techProcessStore.createTechProcess(state.formData);
  state.formData = null;

  if (res) {
    emits('unmount', {
      id: res.id,
      opers: state.operations,
      operations: state.operations
    });
  }

  return res;
};

/**
 * Обрабатывает вызов emit внутри modalBanOperation подтверждения
 *
 * Отправляет запрос на архивацию выбранной операции
 */
const banned = async (): Promise<void> => {
  if (!state.selectedOperation) return;
  try {
    // Запрос на архивацию
    await fetchBanOperation(state.selectedOperation.id);

    // Убираем операцию из списка
    state.operations = state.operations.filter(
      operation => operation.id !== state.selectedOperation.id
    );

    // обнуляем выбранную операцию
    state.selectedOperation = null;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    // Закрываем модальное окно подтверждения
    state.banDialogOpen = false;
  }
};

const printPage = () => {
  print({
    printable: 'operation-table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Технологический процесс',
    font_size: '10pt'
  });
};

const checkMove = ({ draggedContext, relatedContext }) => {
  if (props.entityType === IzdType.detal) return true;
  const draggedIndex = draggedContext.index;
  const targetIndex = relatedContext.index;

  return draggedIndex !== 0 && targetIndex !== 0;
};

const updateVarilables = async () => {
  try {
    const res = await fetchGetTechProcess(props.techProcessId);

    if (!res) return 0;

    state.isCanUpdatedTechProcess = res.isCanUpdated;

    if (res.operations) operationStore.allOperationMutations(res.operations);

    state.description = res.description;
    state.initialDescription = res.description;
  } catch (err) {
    if (isClientError(err)) {
      return showMessage('', err.message, 'e');
    }
    operationStore.removeOperationStorage();
    console.error(err);
    throw err;
  }
};

/**
 * Получает операции, копирует и сортирует по порядку idx
 */
const setOperationsList = (): void => {
  const originOperations = JSON.parse(JSON.stringify(allOperationNewLis.value));

  const sortedOperations = originOperations.sort((a, b) => a.idx - b.idx);

  state.operations = sortedOperations;
};

const reset = (): void => {
  state.operationShow = false;
  state.historyShow = false;
  state.banDialogOpen = false;
  state.openModal = false;
  state.isShowInstrumentInformation = false;
  state.showItemId = null;
  state.showItemType = null;
  state.formData = null;
  state.selectedOperation = null;
  state.description = '';
  state.documents = props.documents;
  state.operations = [];
  state.isCanUpdatedTechProcess = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      try {
        state.loader = true;
        await operationStore.getAllTypeOperations();

        // если технологический процесс уже создан - получаем его
        if (props.techProcessId) {
          await updateVarilables();
        } else {
          operationStore.allOperationMutations([]);
          state.description = '';
          await createTechProcess();
          state.isCanUpdatedTechProcess = true;
        }

        setOperationsList();
      } finally {
        state.loader = false;
      }
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);

watch(
  () => props.documents,
  () => {
    state.documents = props.documents;
  }
);
</script>

<style scoped>
table.table-yui-kit {
  width: 100%;
  border: 0;
  table-layout: fixed;
}
td.table-yui-kit__td:not(.table-yui-kit__td-center) {
  text-align: left;
}

tr.table-yui-kit__tr {
  display: table-row !important;
}

th.table-yui-kit__th {
  font-size: 14px;
  padding: 15.5px 15px !important;
}

.modal-tech-process {
  min-height: 100vh;
  display: grid;
  width: 80%;
  overflow-x: hidden;
}

.modal-tech-process__textarea {
  display: grid;
  align-content: start;
  gap: 10px;
  width: 480px;
  & .button-yui-kit {
    justify-self: start;
  }

  & fieldset.input-yui-kit {
    --background: var(--background-light-color);
  }
}

.modal-tech-process__heading {
  font-size: 18px;
  margin: 0;
  font-weight: normal;
}

.modal-tech-process__title {
  font-size: 20px;
  font-weight: bold;
  margin: 0 0 15px;
}

.modal-tech-process__documents {
  display: flex;
  justify-content: start;
  column-gap: 20px;
  margin-top: 20px;
}

.modal-tech-process__section-btns {
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.modal-tech-process__btns-section {
  flex: 1 1 0;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-tech-process__btns-section:last-child {
  justify-content: flex-end;
}

:deep(textarea) {
  border: 0;
  border-radius: 0;
  height: 118px !important;
}

.modal-tech-process__documents-media {
  width: 480px;
}

.modal-tech-process__table {
  display: grid;
  gap: 10px;
  justify-items: end;
}

.modal-tech-process__table-btns {
  display: inline-grid;
  grid-auto-flow: column;
  font-size: 14px;
  gap: 10px;
}

.attachment_links {
  padding: 0;

  & > p {
    margin: 0;
    cursor: pointer;
    color: var(--primary-color);
    text-decoration: underline;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.align-start {
  align-content: start;
}

table.table-yui-kit .table-yui-kit__td_no-eclipse {
  text-overflow: initial;
}

.modal-tech-process__attention {
  color: var(--error-color);
  font-size: 14px;
}

.drag-handle {
  color: var(--border-color);
  cursor: default;
}

.drag-handle_active {
  cursor: move;
  color: var(--text-light-color);
}
</style>
