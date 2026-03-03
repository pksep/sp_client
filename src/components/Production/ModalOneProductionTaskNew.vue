<template>
  <TemplateRightModal
    v-bind="props"
    class="modal-one-product-task"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
  >
    <template #title>
      Производственное задание № {{ state.task?.id }}
    </template>

    <template #default>
      <div class="modal-one-product-task__content">
        <div class="modal-one-product-task__label">
          <div class="modal-one-product-task__label-title">
            Дата выполнения:
          </div>

          <YCalendar
            class="modal-one-product-task__calendar"
            :set-date="date"
            @change="handleChagneDate"
          />
        </div>

        <div class="modal-one-product-task__row">
          <div
            class="modal-one-product-task__block modal-one-product-task__block_customer"
          >
            <div class="modal-one-product-task__block-title">
              Заказы покупателя
            </div>

            <CustomerOrderTable
              class="modal-one-product-task__table"
              :orders="state.orders"
            />
          </div>

          <div
            class="modal-one-product-task__block modal-one-product-task__block_description"
          >
            <div class="modal-one-product-task__block-title">
              Описание/Примечание
            </div>

            <YTextarea
              v-if="state.task"
              v-model="state.task.description"
              class="modal-one-product-task__description minor"
            />
            <YButton
              class="modal-one-product-task__button"
              @click="handleRefresh"
            >
              Обновить
            </YButton>
          </div>
        </div>

        <ContrastBlock class="modal-one-product-task__block">
          <ProductionTaskPositionTable
            class="modal-one-product-task__table"
            :items="state.items"
            @unmount-change-order="unmountChangeQueue"
            @unmount-change-quantity="unmountChangeQuantity"
            @unmount-delete="unmountDeletePosition"
          />
        </ContrastBlock>

        <div class="modal-one-product-task__row">
          <Accordion
            class="modal-one-product-task__accordion modal-one-product-task__accordion_operations"
            title="Операции"
            open
          >
            <div class="modal-one-product-task__cards">
              <router-link
                v-for="type in state.typeOperations"
                :key="type.tOperationId"
                class="modal-one-product-task__link"
                :to="{
                  name:
                    state.task.working_type === StockOrderType.ass
                      ? 'production-task-by-toperation'
                      : 'task-by-toperation-metalloworking',
                  query: {
                    productionTaskIds: state.task.id,
                    tOperationId: type.tOperationId,
                    productionOperationType: state.task.working_type
                  }
                }"
              >
                <YCard class="modal-one-product-task__card">
                  {{ type.tOperationName }} ({{ type.count }})
                </YCard>
              </router-link>
            </div>
          </Accordion>

          <Accordion
            class="modal-one-product-task__accordion modal-one-product-task__accordion_workers"
            title="Сотрудники"
            open
          >
            <TaskByUsersTable
              v-if="state.task"
              :production-task-id="state.task.id"
              :user-positions="state.users"
            />
            <div class="modal-one-product-task__table"></div>
          </Accordion>
        </div>
      </div>
    </template>

    <!-- Обнуляем центральные кнопки -->
    <template #center-buttons>{{}}</template>

    <template #right-buttons>
      <div class="modal-one-product-task__buttons">
        <YButton class="modal-one-product-task__button" type="outline" disabled>
          <template #left-icon>
            <YIcon
              class="modal-one-product-task__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>

        <YButton
          class="modal-one-product-task__button"
          type="outline"
          @click="handleOpenNewProduction"
        >
          Добавить позиции
        </YButton>
      </div>

      <Teleport to="body">
        <ModalPTSort
          :exclude-ids="choosedAssembleOrMetalloworkingIds"
          :open="state.isShowCreateProductionModal"
          :production-operation-type="state.task?.working_type"
          :production-task-id="state.task?.id"
          @unmount-add-position="unmountAddPosition"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </TemplateRightModal>
</template>

<script setup lang="ts">
import useTableProductionTaskModal from '@/components/Production/extensions/use-table-production-task-modal';
import {
  IProductionTaskPosition,
  IProductionTaskPositionQueueItem
} from '@/components/Production/interface';
import ProductionTaskPositionTable from '@/components/Production/ProductionTaskPositionTable.vue';
import useCalendar from '@/extensions/use-calendar';
import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { useProductionTaskStore } from '@/stores/production-task';
import { useShipmentStore } from '@/stores/shipments';
import { useUsersStore } from '@/stores/users';
import Accordion from '@/UI/Accordion/Accordion.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import TemplateRightModal from '@/UI/Modal/TemplateRightModal.vue';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import CustomerOrderTable from '@/views/Production/ProductionTask/CustomerOrderTable.vue';
import {
  IModalProductionTaskOneEmit,
  IModalProductionTaskOneNewProps,
  IProductionTaskConsumerOrder
} from '@/views/Production/ProductionTask/interfaces/production-task';
import ModalPTSort from '@/views/Production/ProductionTask/ModalPTSort.vue';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable.vue';
import {
  DateMethods,
  ModelProductionTask,
  ModelUser,
  StockOrderType
} from '@pksep/zod-shared';
import { computed, onUnmounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ModalOneProductionTaskNew'
});

const productionTaskStore = useProductionTaskStore();
const userStore = useUsersStore();
const shipmentsStore = useShipmentStore();
const { getTableItem } = useTableProductionTaskModal();
const { date, handleChange: handleChagneDate } = useCalendar();
const dateMethods = new DateMethods();

const props = withDefaults(defineProps<IModalProductionTaskOneNewProps>(), {
  dataTestid: 'ModalOneProductionTask'
});
const emit = defineEmits<IModalProductionTaskOneEmit>();

const state = reactive<{
  loader: boolean;
  task: (ModelProductionTask & { workingPosition: any[]; idx: number }) | null;
  typeOperations: IGetOperarationListResponse[];
  orders: IProductionTaskConsumerOrder[];
  isShowCreateProductionModal: boolean;
  keyModal: number;
  items: IProductionTaskPosition[];
  users: (ModelUser & { positionLength: number })[];
}>({
  loader: false,
  task: null,
  typeOperations: [],
  orders: [],
  items: [],
  users: [],
  isShowCreateProductionModal: false,
  keyModal: 0
});
const users = computed(() => userStore.getUsers);
const choosedAssembleOrMetalloworkingIds = computed(() =>
  state.items.map(item => item.id)
);

/**
 * Обрабатывает закрытие основного модального окна
 */
const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

const unmountChangeDate = (date: Date): void => {
  emit('unmount-change-date', date);
};

/**
 * Обновляет данные в модальном окне при добавление позиции
 */
const unmountAddPosition = async (): Promise<void> => {
  await init();
};

const calculateOperationPosition = (
  operationPositions: any[]
): { operationId: number; equipmentId: number; employeeId: number }[] => {
  return operationPositions.map(operationPosition => ({
    operationId: operationPosition.operation_id,
    equipmentId: operationPosition.equipment_id,
    employeeId: operationPosition.user_id
  }));
};

/**
 * Обрабатывает смену позиций у производственной задачи
 * @param items
 */
const unmountChangeQueue = (
  items: IProductionTaskPositionQueueItem[],
  newIndex: number
): void => {
  if (!state.task) return;
  // получаем все операции
  const operationPos = state.task.production_operation_pos;

  // для каждой операции меняем очередь на новую
  operationPos.forEach(operation => {
    operation.idx = items.find(
      pos => operation[`${operation.type}_id`] === pos.id
    ).queue;
  });

  // Сортируем операции по очереди
  operationPos.sort((a, b) => a.idx - b.idx);

  const pos = state.task.production_operation_pos[newIndex];

  productionTaskStore.updateProductionTaskPositions({
    id: pos.id,
    type: pos.type,
    production_task_id: pos.production_task_id,
    operation_positions: calculateOperationPosition(pos.operation_positions),
    quantity: +pos.quantity,
    idx: newIndex,
    ass_id: pos.ass_id,
    metall_id: pos.metall_id
  });
};

const unmountChangeQuantity = (id: number, quantity: number): void => {
  if (!state.task) return;

  const pos = state.task.production_operation_pos.find(
    operation => operation[`${operation.type}_id`] === id
  );

  pos.quantity = quantity;
  productionTaskStore.updateProductionTaskPositions({
    id: pos.id,
    type: pos.type,
    production_task_id: pos.production_task_id,
    operation_positions: calculateOperationPosition(pos.operation_positions),
    quantity: +pos.quantity,
    idx: pos.idx,
    ass_id: pos.ass_id,
    metall_id: pos.metall_id
  });
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowCreateProductionModal = false;
};

/**
 * Обрабатывает удаление элемента из списка
 * @param id
 */
const unmountDeletePosition = async (id: number): Promise<void> => {
  if (!state.task) return;

  // Отправляем запрос на удаление позиции
  const operation = state.task.production_operation_pos.find(
    operation => operation[`${operation.type}_id`] === id
  );

  await productionTaskStore.deleteProductionTaskPositions(operation.id);

  // Получаем операции
  const operations = state.task.production_operation_pos;

  // Убираем из списка операций для отправки данных на бэк
  state.task.production_operation_pos = operations
    .filter(operation => operation.id !== id)
    .map((operation, idx) => ({
      ...operation,
      idx
    }));

  // удаляем позицию из данных для формирования таблицы
  state.task.workingPosition = state.task.workingPosition.filter(
    item => item.id !== id
  );

  // пересобираем массив для таблицы
  setItems();
};

/**
 * Открывает модалку создания производтсвенной задачи
 */
const handleOpenNewProduction = (): void => {
  state.isShowCreateProductionModal = true;
  state.keyModal++;
};

/**
 * Обновляет данные
 */
const handleRefresh = async (): Promise<void> => {
  const res = await updateProductionTask();

  if (res) {
    await init();
  }
};

/**
 * Формирует массив типов операций
 */
const setTypeOperation = async (): Promise<void> => {
  if (!state.task) return;

  state.typeOperations = await productionTaskStore.fetchTOpeartionList({
    productionOperationType: state.task.working_type,
    productionTaskIds: [state.task.id]
  });
};

/**
 * Формирует массив заказов покупателей
 */
const setOrders = async (): Promise<void> => {
  if (!state.task) return;

  const shipmentIds = Array.isArray(state.task.details_filters.byOrder.orderId)
    ? state.task.details_filters.byOrder.orderId
    : [state.task.details_filters.byOrder.orderId];

  const shipments = await shipmentsStore.fetchAttributes({
    shipmentIds,
    attributes: ['id', 'number_order', 'date_by_urgency', 'date_shipments']
  });

  if (!shipments) return;
  state.orders = shipments.map(shipment => ({
    id: shipment.id,
    name: shipment.number_order,
    dateShipment: getLocalDate(shipment.date_by_urgency, '-'),
    dateUrgency: getLocalDate(shipment.date_shipments, '-')
  }));
};

/**
 * Формирует массив выбранных позиций
 */
const setItems = (): void => {
  if (!state.task) return;

  state.items = state.task.workingPosition
    .sort((a, b) => a.idx - b.idx)
    .map(item => {
      let operationPos;

      if (state.task.working_type === StockOrderType.ass) {
        operationPos = state.task.production_operation_pos.find(
          el => el.ass_id === item.id
        );
      }

      if (state.task.working_type === StockOrderType.metall) {
        operationPos = state.task.production_operation_pos.find(
          el => el.metall_id === item.id
        );
      }

      return getTableItem(item, state.task.working_type, operationPos);
    })
    .filter(item =>
      state.task.production_operation_pos.find(
        operation => operation[`${operation.type}_id`] === item.id
      )
    );
};

/**
 * Формиурет массив пользователей, связанных с производственной задачей
 */
const setUsers = (): void => {
  state.task.production_operation_pos.forEach(operationPos => {
    const { operation_positions: operationPositions } = operationPos;

    // Поулчаем id сборки
    const typeId = operationPos.metall_id || operationPos.ass_id;

    // Пытаемся найти его
    const item = state.task.workingPosition.find(item => item.id === typeId);

    // Если не нашли, то не учитываем
    if (!item) return;

    const usersId = new Set();

    operationPositions.forEach(operation => {
      usersId.add(operation.user_id);
    });

    for (const userId of Array.from(usersId)) {
      const findUser = state.users.find(el => userId === el.id);

      if (!findUser) {
        const user = users.value.find(el => el.id === userId);
        if (user) {
          state.users.push({ positionLength: 1, ...user });
        }
      } else findUser.positionLength++;
    }
  });
};

/**
 * устанавливает дату текущего производственного задания
 */
const setDate = (): void => {
  if (!state.task) return;

  date.value = new Date(state.task.due_data);
};

/**
 * Отправляет запрос на обновление производственной задачи
 */
const updateProductionTask = async (): Promise<void> => {
  if (!state.task) return;

  // Првоеряем дату
  if (!date.value) {
    showMessage('', 'Выберите дату', 'w');
    return;
  }

  // Отправляем запрос
  const res = await productionTaskStore.fetchUpdateProductionTask({
    productionTaskId: state.task.id,
    description: state.task?.description || '',
    dueDate: dateMethods.formatToPostgresTimeFromat(date.value)
  });

  // Выводим сообщение если произошла ошибка
  if (!res) {
    showMessage('', 'Произошла ошибка при обновлении задачи', 'e');
    return;
  }

  // отправляем родителю событие об изменение даты
  unmountChangeDate(date.value);
};

/**
 * Устанавливает в task данные производственной задачи
 */
const getProductionTaskFunc = async () => {
  state.task = await productionTaskStore.fetchProductionTaskById(props.id);
};

const init = async (): Promise<void> => {
  if (!props.id) return;

  state.loader = true;
  const promises = [];

  promises.push(getProductionTaskFunc());
  promises.push(userStore.getAllUsers({ light: true, checkedCache: false }));

  await Promise.all(promises);

  if (!state.task) {
    unmountClose();
    showMessage('', 'Отсутствуют производственные задания', 'e');
    return;
  }

  setDate();
  setItems();
  setUsers();
  await Promise.all([setOrders(), setTypeOperation()]);

  state.loader = false;
};

const reset = (): void => {
  state.isShowCreateProductionModal = false;
  state.task = null;
  state.typeOperations = [];
  state.orders = [];
  state.users = [];
  state.items = [];
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      reset();
      init();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);

onUnmounted(() => {
  reset();
});
</script>

<style scoped>
.modal-one-product-task {
  &:deep(.modal-yui-kit__modal-content) {
    width: 90vw;
  }
}
.modal-one-product-task__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-one-product-task__label {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-one-product-task__label-title {
  font-size: 18px;
}

:deep(.modal-one-product-task__calendar button) {
  padding-top: 9px;
  padding-bottom: 9px;
}

:deep(.modal-one-product-task__calendar button button) {
  display: none;
}

.modal-one-product-task__row {
  display: flex;
  gap: 20px;
}

.modal-one-product-task__block {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.modal-one-product-task__block_description {
  width: 100%;
  max-width: 510px;
}
.modal-one-product-task__block_customer {
  max-width: 566px;
}

.modal-one-product-task__block-title {
  color: var(--text-color);
  font-size: 18px;
}

.modal-one-product-task__table {
}

.modal-one-product-task
  :deep(.modal-one-product-task__description textarea.input-yui-kit__input) {
  height: 111px;
}

.modal-one-product-task__accordion_operations {
  flex: 1 1 52.7%;
}

.modal-one-product-task__accordion_workers {
  flex: 1 1 42%;
}

.modal-one-product-task__cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px 10px;
  flex-wrap: wrap;
}

.modal-one-product-task__card {
  height: 75px;
  text-align: center;
}

button.modal-one-product-task__button {
  gap: 10px;
  align-self: flex-end;
}

:deep(button.modal-one-product-task__button span) {
  display: flex;
}
</style>
