<template>
  <ModalRight
    class="modal-operation-by-pt"
    :loader="state.loader"
    :open
    @unmount-close="$emit('unmount-close')"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title>ПЗ по операциям</template>

    <template #default>
      <div class="modal-operation-by-pt__main">
        <div class="modal-operation-by-pt__info">
          <RowLabel class="modal-operation-by-pt__label">
            <template #title> Операция: </template>

            <template #default>
              <div class="link" @click="handleClickOnName">
                {{ state.name }}
              </div>
            </template>
          </RowLabel>

          <RowLabel
            v-if="props.entityType === StockOrderType.metall"
            class="modal-operation-by-pt__label modal-operation-by-pt__label_executer"
          >
            <template #title> Оборудование: </template>

            <template #default>
              <YBaseFilter
                class="modal-operation-by-pt__equipment-filter"
                is-search
                is-use-anchor
                :options="
                  stateEquipment.optionsByTypeOperationId[
                    state.typeOperationId
                  ] || []
                "
              >
                <template #body="slotBodyProps">
                  <div
                    v-if="state.executerEntity"
                    class="modal-operation-by-pt__executer-wrapper"
                  >
                    <div
                      class="modal-operation-by-pt__executer link"
                      @click="handleClickOnExecuter()"
                    >
                      {{ state?.executerEntity?.label }}
                    </div>

                    <YButton
                      v-if="false"
                      class="modal-operation-by-pt__executer-button"
                      size="little"
                      type="secondary"
                      @click="
                        () => {
                          handleResetExecuter(state.operationPosId);
                          slotBodyProps.closeOpenList();
                        }
                      "
                    >
                      <YIcon
                        class="modal-operation-by-pt__executer-icon"
                        height="16"
                        name="reset"
                        width="16"
                      />
                    </YButton>
                  </div>

                  <div v-else></div>

                  <div
                    v-if="false"
                    class="modal-operation-by-pt__executer-empty"
                  >
                    <YButton
                      class="modal-operation-by-pt__executer-button"
                      size="little"
                      type="secondary"
                      @click="slotBodyProps.closeOpenList"
                    >
                      Выбрать
                    </YButton>
                  </div>
                </template>
              </YBaseFilter>
            </template>
          </RowLabel>

          <RowLabel
            v-else-if="props.entityType === StockOrderType.ass"
            class="modal-operation-by-pt__label modal-operation-by-pt__label_executer"
          >
            <template #title> Исполнитель: </template>

            <template #default>
              <div class="modal-operation-by-pt__executer-wrapper">
                <span
                  v-if="!!state.executerEntity?.label"
                  class="link left"
                  @click="handleClickOnExecuter()"
                >
                  {{ state.executerEntity.label }}
                </span>

                <YButton
                  v-if="false"
                  class="select-button no-print"
                  size="small"
                  type="secondary"
                  @click.stop="handleSelectUser()"
                >
                  Выбрать
                </YButton>

                <YButton
                  v-if="false"
                  class="reset-button no-print"
                  size="small"
                  type="secondary"
                  @click.stop="handleSelectUser()"
                >
                  <YIcon height="18" name="reset" width="18" />
                </YButton>
              </div>
            </template>
          </RowLabel>

          <RowLabel class="modal-operation-by-pt__label">
            <template #title> Заказано: </template>

            <template #default>
              {{ state.ordered }}
            </template>
          </RowLabel>

          <RowLabel class="modal-operation-by-pt__label">
            <template #title> Заказано по ПЗ: </template>

            <template #default>
              {{ state.totalOrdereByPT }}
            </template>
          </RowLabel>
        </div>

        <div class="modal-operation-by-pt__block">
          <div class="modal-operation-by-pt__block-title">Операция</div>

          <YTable
            class="modal-operation-by-pt__table modal-operation-by-pt__table_operation"
          >
            <template #head>
              <YHeadTableRow class="modal-operation-by-pt__head-row">
                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_number"
                >
                  № ПЗ
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_time-to-prepare"
                >
                  Время на изготовление ч/мин
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_main-time"
                >
                  Основное время
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_plan-time"
                >
                  Дата планируемой готовности на пред. операцию
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_start-time"
                >
                  Начало работ по операции
                </YTableTh>
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow class="modal-operation-by-pt__row">
                <!-- № ПЗ -->
                <YTableTd class="modal-operation-by-pt__td center">
                  {{ state.operationEnitity.ptId }}
                </YTableTd>

                <!-- Время на изготовление ч/мин -->
                <YTableTd class="modal-operation-by-pt__td center">
                  {{ getTimeFromMinute(state.operationEnitity.timeToPrepare) }}
                </YTableTd>

                <!-- Основное время -->
                <YTableTd
                  class="modal-operation-by-pt__td link center"
                  @click="handleClickOnMainTime"
                >
                  {{ getTimeFromMinute(state.operationEnitity.mainTime) }}
                </YTableTd>

                <!-- Дата планируемой готовности на пред. операцию -->
                <YTableTd class="modal-operation-by-pt__td center">
                  {{
                    state.operationEnitity?.planedTime
                      ? getLocalDateAndTime(
                          state.operationEnitity.planedTime,
                          true
                        )
                      : '-'
                  }}
                </YTableTd>

                <!-- Начало работ по операции -->
                <YTableTd class="modal-operation-by-pt__td center">
                  {{
                    state.operationEnitity?.startTime
                      ? getLocalDateAndTime(
                          state.operationEnitity.startTime,
                          true
                        )
                      : '-'
                  }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>

        <div class="modal-operation-by-pt__block">
          <div class="modal-operation-by-pt__block-title">
            Остальной технологический процесс
          </div>

          <OperationByPTTable
            class="modal-operation-by-pt__table"
            :items="stateOperationByPt.items"
            :type="entityType"
            @unmount-change-executer="unmountChangeExecuter"
            @unmount-reset-executer="unmountResetExecuter"
          />
        </div>
      </div>

      <ModalTechProcess
        :open="state.isShowTechProcessModal"
        :tech-process-id="state.techProcessId"
        @close="unmountCloseModal"
      />

      <ModalInformation
        :id="state.selectedId"
        :open="state.isShowEquipmentModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalUserInfo
        :id="state.selectedId"
        :open="state.isShowUserModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalListUser
        :data-testid="`${dataTestid}-ModalListUser`"
        :get-one="true"
        :open-modal="state.isShowChooseUserModal"
        @close="unmountCloseModal"
        @unmount="unmountUserModal"
      />
    </template>

    <template #bottom>
      <div class="modal-operation-by-pt__bottom">
        <YButton
          class="modal-operation-by-pt__button"
          type="outline"
          @click="$emit('unmount-close')"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import useOperationByPtTable from '@/components/ProductionTask/extensions/use-operation-by-pt-table';
import {
  IExecutiveTableItemAbstact,
  IModalOperationByPt
} from '@/components/ProductionTask/interface';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import ModalListUser from '@/components/Users/ModalListUser.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import RowLabel from '@/UI/Labels/RowLabel.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import { isClientError } from '@pksep/reqi';
import {
  EntityTypes,
  ModelUser,
  openInNewTab,
  StockOrderType
} from '@pksep/zod-shared';
import { reactive, watch } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';

const { state: stateOperationByPt, fetchTaskByOperation } =
  useOperationByPtTable({
    decorators: {
      fetch(calle) {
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

const router = useRouter();

const { state: stateEquipment, resetParams } = useEquipemntesFilter();

const {
  fetchSetEquipmentToProductionTaskItem,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();

const props = defineProps<IModalOperationByPt>();

const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  name: string;
  ordered: number;
  totalOrdereByPT: number;
  typeEntity: EntityTypes;
  loader: boolean;
  typeOperationId: number;
  operationPosId: number;
  techProcessId: number;
  operationEnitity: {
    ptId: number;
    id: number;
    timeToPrepare: number;
    mainTime: number;
    planedTime: string;
    startTime: string;
  };
  isShowTechProcessModal: boolean;
  isShowAssembleOperationPathModal: boolean;
  isShowEquipmentModal: boolean;
  isShowUserModal: boolean;
  isShowChooseUserModal: boolean;
  selectedId: number;
  executerEntity: IExecutiveTableItemAbstact | null;
  executerType: ExecutiveTypeEnum | null;
}>({
  name: '',
  ordered: 0,
  totalOrdereByPT: 0,
  typeEntity: EntityTypes.detal,
  loader: false,
  typeOperationId: null,
  techProcessId: null,
  operationPosId: null,
  isShowAssembleOperationPathModal: false,
  isShowTechProcessModal: false,
  isShowEquipmentModal: false,
  isShowUserModal: false,
  isShowChooseUserModal: false,
  selectedId: null,
  executerEntity: null,
  executerType: null,
  operationEnitity: {
    ptId: null,
    id: null,
    mainTime: 0,
    planedTime: '',
    startTime: '',
    timeToPrepare: 0
  }
});

const unmountCloseModal = (): void => {
  state.isShowAssembleOperationPathModal = false;
  state.isShowTechProcessModal = false;
  state.isShowEquipmentModal = false;
  state.isShowUserModal = false;
  state.selectedId = null;
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param idTask
 */
const unmountChangeExecuter = (
  operationPosId: number,
  executerId: number,
  executerLabel: string
): void => {
  const task = stateOperationByPt.items
    .flatMap(item => item.operations)
    .find(item => item.operationPosId === operationPosId);

  if (!task) return;

  try {
    if (task.executerType === ExecutiveTypeEnum.equipment) {
      changeEquipmentInPosition(task.operationPosId, executerId);
      task.equipmentId = executerId;
    }

    if (task.executerType === ExecutiveTypeEnum.user) {
      changeResponsibleInPosition(task.operationPosId, executerId);
      task.userId = executerId;
    }

    task.executerEntity = {
      id: executerId,
      label: executerLabel
    };

    if (operationPosId === state.operationPosId) {
      state.executerEntity = {
        id: executerId,
        label: executerLabel
      };
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/**
 * Сбрасывает исполнителя задачи (оборудование)
 * @param idTask
 */
const unmountResetExecuter = async (operationPosId: number): Promise<void> => {
  // Находим позицию
  const task = stateOperationByPt.items
    .flatMap(item => item.operations)
    .find(item => item.operationPosId === operationPosId);

  if (!task) return;

  // Сбрасываем позицию
  task.executerEntity = null;

  if (operationPosId === state.operationPosId) {
    state.executerEntity = null;
  }
  // Отправляем запрос на свервер на сброс
  changeEquipmentInPosition(task.operationPosId, null);
};

/**
 * Обрабатывает выбор исполнителя и отправляет данные в родительский компонент
 * @param user
 */
const unmountUserModal = async (user: ModelUser) => {
  console.log(user);
};

// Функционал на будущее
// const handleChangeExecuter = (
//   operationPosId: number,
//   executerId: string
// ): void => {
//   const executer = getEquipmentById(executerId);

//   if (!executer) {
//     showMessage('', 'Не возможно найти исполнителя', 'e');
//     return;
//   }
// };

// const handleLoadOptionsEquipment = (typeOperationId: number): void => {
//   if (
//     !stateEquipment.optionsByTypeOperationId?.[typeOperationId] ||
//     stateEquipment.optionsByTypeOperationId?.[typeOperationId]?.length === 0
//   ) {
//     loadEquipmentForFilter(typeOperationId);
//   }
// };

const handleClickOnName = (): void => {
  let route: RouteLocationResolved;
  if (!state?.executerEntity?.id) {
    if (state.executerType === ExecutiveTypeEnum.equipment) {
      showMessage(
        '',
        'Не возможно перейти к пз по оборудованию. Нет оборудования',
        'w'
      );

      return;
    } else {
      showMessage(
        '',
        'Не возможно перейти к пз по исполнителю. Нет исполнителя',
        'w'
      );

      return;
    }
  }
  if (props.entityType === StockOrderType.metall) {
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: state.operationEnitity.ptId,
        equipmentId: state.executerEntity.id
      }
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId: state.operationEnitity.ptId,
        userId: state.executerEntity.id
      }
    });
  }

  openInNewTab(route.fullPath);
};

/**
 * Обрабатывает клик по исполнителю
 *
 * Открывает модально окно исполнителя (пользователя / оборудования)
 * @param position
 */
const handleClickOnExecuter = (): void => {
  if (!state.executerEntity) return;

  state.selectedId = state.executerEntity.id;

  if (state.executerType === ExecutiveTypeEnum.user) {
    state.isShowUserModal = true;
  }

  if (state.executerType === ExecutiveTypeEnum.equipment) {
    state.isShowEquipmentModal = true;
  }
};

/**
 * Обрабатывает особый клик на кнопку "Сбросить"
 *
 * Отправляет событие родителю на сброс исполнителя
 * @param idTask
 */
const handleResetExecuter = (operationPosId: number): void => {
  console.log(operationPosId);
};

/**
 * Обрабатывает клик по выбору или сбросу исполнителя
 * @param operaion
 */
const handleSelectUser = (): void => {
  state.isShowChooseUserModal = true;
};

const handleClickOnMainTime = (): void => {
  state.isShowTechProcessModal = true;
};

/**
 * Изменяет оборудование в позиции задачи
 * @param operationPosId
 * @param equipmentId
 */
const changeEquipmentInPosition = async (
  operationPosId: number,
  equipmentId: number | null
): Promise<void> => {
  try {
    state.loader = true;
    await fetchSetEquipmentToProductionTaskItem(operationPosId, equipmentId);
  } finally {
    state.loader = false;
  }
};

const changeResponsibleInPosition = async (
  operationPosId: number,
  responsibleId: number | null
): Promise<void> => {
  try {
    state.loader = true;
    await fetchSetResponsibleToProductionTaskItem({
      productionPosId: operationPosId,
      userId: responsibleId
    });
  } finally {
    state.loader = false;
  }
};

const handleCloseModal = (): void => {
  emit('unmount-close');
};

/**
 * Сбрасывает состояние модального окна
 */
const reset = (): void => {
  state.name = '';
  state.ordered = 0;
  state.totalOrdereByPT = 0;
  stateOperationByPt.items = [];
  state.typeOperationId = null;
  state.techProcessId = null;
  state.operationEnitity = {
    id: null,
    ptId: null,
    mainTime: 0,
    planedTime: '',
    startTime: '',
    timeToPrepare: 0
  };
  resetParams();
};

/**
 * Инициализирует модальное окно
 */
const init = async (): Promise<void> => {
  if (!props.entityId || !props.entityType || !props.operationId) {
    showMessage('', 'Нет данных', 'w');
    handleCloseModal();
    return;
  }

  try {
    const res = await fetchTaskByOperation(
      props.entityId,
      props.entityType,
      props.operationId
    );

    state.name = res.mainEntity.name;
    state.ordered = res.mainEntity.ordered;
    state.totalOrdereByPT = res.mainEntity.orderedByTask;
    state.typeEntity = res.mainEntity.type;
    state.typeOperationId = res.mainEntity.typeOperationId;
    state.operationEnitity = {
      id: res.mainEntity.id,
      ptId: res.mainEntity.productionTaskId,
      mainTime: res.mainEntity.mainTime,
      planedTime: res.mainEntity.prevcalculatedCreateTime,
      startTime: res.mainEntity.startTime,
      timeToPrepare: res.mainEntity.createTime
    };
    state.operationPosId = res.mainEntity.operationPositionId;
    state.techProcessId = res.mainEntity.techProcessIds;

    if (props.entityType === StockOrderType.metall) {
      if (res.mainEntity.equipment)
        state.executerEntity = {
          id: res.mainEntity.equipment.id,
          label: res.mainEntity.equipment.name
        };

      state.executerType = ExecutiveTypeEnum.equipment;
    } else {
      if (res.mainEntity.user)
        state.executerEntity = {
          id: res.mainEntity.user.id,
          label: res.mainEntity.user.login
        };

      state.executerType = ExecutiveTypeEnum.user;
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  }
};
watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-operation-by-pt {
  max-width: 1220px;
  width: 100%;
}

.modal-operation-by-pt__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.modal-operation-by-pt__block,
.modal-operation-by-pt__info {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-operation-by-pt__block-title {
  font-size: 18px;
  color: var(--text-color);
}

.modal-operation-by-pt__label-wrapper {
}

.modal-operation-by-pt__label {
}

.modal-operation-by-pt__value {
}

.modal-operation-by-pt__copy {
}

.modal-operation-by-pt__table {
  max-width: 1160px;
}

.modal-operation-by-pt__bottom {
  display: flex;
  justify-content: center;
}

.modal-operation-by-pt__button {
}

.modal-operation-by-pt {
}

.modal-operation-by-pt__head-row {
}

.modal-operation-by-pt__table_operation {
  max-width: 745px;
}

th.modal-operation-by-pt__th {
  line-height: 100%;
  height: 66px;
}
.modal-operation-by-pt__th_number {
  width: 130px;
}

.modal-operation-by-pt__th_time-to-prepare,
.modal-operation-by-pt__th_main-time,
.modal-operation-by-pt__th_start-time {
  width: 150px;
}

.modal-operation-by-pt__th_plan-time {
  width: 160px;
}

.modal-operation-by-pt__row {
}

.modal-operation-by-pt__td {
}

.modal-operation-by-pt__executer-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-operation-by-pt__label_executer {
  align-items: center;
}

.modal-operation-by-pt__label_executer :deep(.row-label__label) {
  align-self: auto;
}
</style>
