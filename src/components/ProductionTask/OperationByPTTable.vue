<template>
  <YTable class="operation-by-pt-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="operation-by-pt-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          № ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_ordered-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThOrderedByPT`"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_executer"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          {{ labelExecutiveType }}
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_time-per-item"
          :data-testid="`${dataTestid}-HeadRow-ThTimePerItem`"
        >
          Время выполнения 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_complited"
          :data-testid="`${dataTestid}-HeadRow-ThComplited`"
        >
          Сделано по ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_start-time"
          :data-testid="`${dataTestid}-HeadRow-ThStartTime`"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_required-time"
          :data-testid="`${dataTestid}-HeadRow-ThRequiredTime`"
        >
          Дата требуемой готовности на операцию
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_plan-time"
          :data-testid="`${dataTestid}-HeadRow-ThPlanTime`"
        >
          Дата планируемой готовности на операцию
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="pt in items" :key="pt.id">
        <YTableRow
          class="operation-by-pt-table__row"
          :data-testid="`${dataTestid}-Row-${pt.id}`"
        >
          <!-- № ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-Row-${pt.id}-Number`"
            :rowspan="pt.operations.length + 1"
          >
            {{ pt.number }}
          </YTableTd>

          <!-- Заказано по ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
            :rowspan="pt.operations.length + 1"
          >
            {{ pt.orderedByPt }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="operation in pt.operations"
          :key="operation.id"
          class="operation-by-pt-table__row operation-by-pt-table__row_operation"
          :data-testid="`${dataTestid}-RowOperation-${pt.id}`"
        >
          <!-- Наименование операции -->
          <YTableTd
            class="operation-by-pt-table__td link"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Name`"
            @click="handleClickOnName(operation, pt.id)"
          >
            {{ operation.name }}
          </YTableTd>

          <!-- Оборудование / исполнитель -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution`"
          >
            <YBaseFilter
              v-if="operation.executerType === ExecutiveTypeEnum.equipment"
              class="operation-by-pt-table__equipment-filter"
              is-search
              is-use-anchor
              :options="
                stateEquipment.optionsByTypeOperationId[
                  operation.typeOperationId
                ] || []
              "
              @change="
                (id: string) =>
                  handleChangeExecuter(operation.operationPosId, id)
              "
              @unmount-open.once="
                handleLoadOptionsEquipment(operation.typeOperationId)
              "
              @unmount-pagination="paginate(operation.typeOperationId)"
            >
              <template #body="slotBodyProps">
                <div
                  v-if="operation.executerEntity"
                  class="operation-by-pt-table__executer-wrapper"
                >
                  <div
                    class="operation-by-pt-table__executer link"
                    @click="handleClickOnExecuter(operation)"
                  >
                    {{ operation?.executerEntity?.label }}
                  </div>

                  <YButton
                    class="operation-by-pt-table__executer-button"
                    size="little"
                    type="secondary"
                    @click="
                      () => {
                        handleResetExecuter(operation.operationPosId);
                        slotBodyProps.closeOpenList();
                      }
                    "
                  >
                    <YIcon
                      class="operation-by-pt-table__executer-icon"
                      height="16"
                      name="reset"
                      width="16"
                    />
                  </YButton>
                </div>

                <div v-else class="operation-by-pt-table__executer-empty">
                  <YButton
                    class="operation-by-pt-table__executer-button"
                    size="little"
                    type="secondary"
                    @click="slotBodyProps.closeOpenList"
                  >
                    Выбрать
                  </YButton>
                </div>
              </template>
            </YBaseFilter>

            <div v-else class="operation-by-pt-table__executer-wrapper">
              <span
                v-if="operation.executerEntity?.label"
                class="link left"
                @click="handleClickOnExecuter(operation)"
              >
                {{ operation.executerEntity.label }}
              </span>

              <YButton
                v-else
                class="select-button no-print"
                size="small"
                type="secondary"
                @click.stop="handleSelectUser(operation)"
              >
                Выбрать
              </YButton>

              <YButton
                v-if="operation.executerEntity"
                class="reset-button no-print"
                size="small"
                type="secondary"
                @click.stop="handleSelectUser(operation)"
              >
                <YIcon height="18" name="reset" width="18" />
              </YButton>
            </div>
          </YTableTd>

          <!-- Время выполнения 1 шт ч/мин -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-TimePerItem`"
          >
            {{ getTimeFromMinute(operation.timeToPrepare) }}
          </YTableTd>

          <!-- Сделано по ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
          >
            {{ operation.complited }}
          </YTableTd>

          <!-- Начало работ по операции -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-StartTime`"
          >
            {{
              operation.startTime
                ? getLocalDateAndTime(operation.startTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата требуемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-RequiredTime`"
          >
            {{
              operation.requiredTime
                ? getLocalDateAndTime(operation.requiredTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата планируемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :class="[
              getAlertDateClass(operation.plannedTime, operation.requiredTime)
            ]"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-PlanTime`"
          >
            {{
              operation.plannedTime
                ? getLocalDateAndTime(operation.plannedTime, true)
                : '-'
            }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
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
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IOperationByPtTableEmit,
  IOperationByPtTableProps,
  IOperationTableByPtOperation
} from '@/components/ProductionTask/interface';
import ModalListUser from '@/components/Users/ModalListUser.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import { getTimeFromMinute } from '@/utils/time';
import { ModelUser, openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';

const router = useRouter();

const props = withDefaults(defineProps<IOperationByPtTableProps>(), {
  dataTestid: 'OperationByPTTable'
});

const emit = defineEmits<IOperationByPtTableEmit>();

const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById,
  resetParams
} = useEquipemntesFilter();

const state = reactive<{
  selectedId: number | null;
  selectedOperation: IOperationTableByPtOperation | null;
  isShowEquipmentModal: boolean;
  isShowUserModal: boolean;
  isShowChooseUserModal: boolean;
}>({
  selectedId: null,
  selectedOperation: null,
  isShowEquipmentModal: false,
  isShowUserModal: false,
  isShowChooseUserModal: false
});

const labelExecutiveType = computed<string>(() => {
  switch (props.type) {
    case StockOrderType.ass:
      return 'Исполнитель';
    case StockOrderType.metall:
      return 'Оборудование';
    default:
      return '';
  }
});

const unmountCloseModal = (): void => {
  state.isShowEquipmentModal = false;
  state.isShowUserModal = false;
  state.isShowChooseUserModal = false;
  state.selectedId = null;
};

/**
 * Обрабатывает выбор исполнителя и отправляет данные в родительский компонент
 * @param user
 */
const unmountUserModal = async (user: ModelUser) => {
  if (!state.selectedOperation) return;
  emit(
    'unmount-change-executer',
    state.selectedOperation.operationPosId,
    +user.id,
    user.login
  );
};

const handleClickOnName = (
  item: IOperationTableByPtOperation,
  taskId?: number | null
): void => {
  let route: RouteLocationResolved;
  if (item.type === StockOrderType.metall) {
    if (!item.equipmentId) {
      showMessage(
        '',
        'Не возможно перейти к пз по оборудованию. Нет оборудования',
        'w'
      );

      return;
    }
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId,
        equipmentId: item.equipmentId
      }
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId,
        userId: item.userId
      }
    });
  }

  openInNewTab(route.fullPath);
};

const handleChangeExecuter = (
  operationPosId: number,
  executerId: string
): void => {
  const executer = getEquipmentById(executerId);

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit('unmount-change-executer', operationPosId, +executerId, executer.name);
};

const handleLoadOptionsEquipment = (typeOperationId: number): void => {
  if (
    !stateEquipment.optionsByTypeOperationId?.[typeOperationId] ||
    stateEquipment.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadEquipmentForFilter(typeOperationId);
  }
};

/**
 * Обрабатывает клик по исполнителю
 *
 * Открывает модально окно исполнителя (пользователя / оборудования)
 * @param position
 */
const handleClickOnExecuter = (
  position: IOperationTableByPtOperation
): void => {
  if (!position.executerEntity) return;

  state.selectedId = position.executerEntity.id;

  if (position.executerType === ExecutiveTypeEnum.user) {
    state.isShowUserModal = true;
  }

  if (position.executerType === ExecutiveTypeEnum.equipment) {
    state.isShowEquipmentModal = true;
  }
};

/**
 * Обрабатывает клик по выбору или сбросу исполнителя
 * @param operaion
 */
const handleSelectUser = (operaion: IOperationTableByPtOperation): void => {
  state.selectedOperation = operaion;
  state.isShowChooseUserModal = true;
};

/**
 * Обрабатывает особый клик на кнопку "Сбросить"
 *
 * Отправляет событие родителю на сброс исполнителя
 * @param idTask
 */
const handleResetExecuter = (operationPosId: number): void => {
  emit('unmount-reset-executer', operationPosId);
};

onMounted(() => {
  // loadEquipmentForFilter();
});

onUnmounted(() => {
  resetParams();
});
</script>

<style scoped>
.operation-by-pt-table {
}
.operation-by-pt-table__head-row {
}

th.operation-by-pt-table__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 5px;
}

.operation-by-pt-table__th_number {
  width: 130px;
}

.operation-by-pt-table__th_name {
  width: 240px;
}

.operation-by-pt-table__th_complited,
.operation-by-pt-table__th_ordered-by-pt {
  width: 80px;
}

.operation-by-pt-table__th_time-per-item,
.operation-by-pt-table__th_start-time {
  width: 105px;
}

.operation-by-pt-table__th_executer {
  width: 130px;
}

.operation-by-pt-table__th_required-time {
  width: 130px;
}

.operation-by-pt-table__th_plan-time {
  width: 150px;
}

.operation-by-pt-table__row {
}

.operation-by-pt-table__row_active {
  background-color: var(--background-primary-color);
}

.operation-by-pt-table__row:first-child
  + .operation-by-pt-table__row_operation
  .operation-by-pt-table__td {
  border-top: 0.5px solid transparent;
}

.operation-by-pt-table__row_operation .operation-by-pt-table__td {
  border-left: 0.5px solid var(--border-color);
}

.operation-by-pt-table__td {
}

.operation-by-pt-table__executer-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
}

.operation-by-pt-table__executer {
}

.operation-by-pt-table__executer-button {
}

.operation-by-pt-table__executer-icon {
}

.operation-by-pt-table__executer-empty {
  display: flex;
  justify-content: center;
}
</style>
