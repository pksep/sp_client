<template>
  <YTable class="production-task-position-table">
    <template #head>
      <YHeadTableRow class="production-task-position-table__head-row">
        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_draggable"
        />

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_popover"
        />

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number-order"
        >
          № заказа покупателя
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_data-urgency"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_date-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_ordered"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_planned-by-production-task"
        >
          Запланировано по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_access-count"
        >
          Доступ к планированию по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_operations"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_readness"
        >
          Готовность в %
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_deficit"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          Время изготовления 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_my-quantity"
        >
          СВОЕ <br />
          кол-во
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          Время изготовления СВОЕго ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body-group>
      <Draggable
        handle=".production-task-position-table__td_draggable"
        item-key="id"
        tag="tbody"
        :list="state.items"
        @change="handleMovedPosition"
      >
        <template #item="{ element: entity, index: idx }">
          <YTableRow class="production-task-position-table__row">
            <!-- Перетаскивание -->
            <YTableTd
              class="production-task-position-table__td production-task-position-table__td_draggable"
            >
              <div class="production-task-position-table__wrapper">
                <YIcon color="var(--text-light-color)" name="move" />
              </div>
            </YTableTd>

            <!-- popover -->
            <YTableTd
              class="production-task-position-table__td"
              @click.stop="togglePopover(entity.id, $event)"
            >
              <div class="production-task-position-table__wrapper">
                <YPopover
                  class="production-task-position-table__popover"
                  tooltip="Заказы и др."
                  :is-show="statePopover.popoverOpen[entity.id]"
                  :options="entity.popover"
                  @click.stop="togglePopover(entity.id, $event)"
                  @close="closePopover(entity.id)"
                />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd class="production-task-position-table__td center">
              {{ idx + 1 }}
            </YTableTd>

            <!-- Изображение -->
            <YTableTd class="production-task-position-table__td">
              <div class="production-task-position-table__wrapper">
                <TableImage
                  class="production-task-position-table__image"
                  :ava-alt="entity.name"
                  :ava-path="entity.image"
                />
              </div>
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd class="production-task-position-table__td">
              {{ entity.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              class="production-task-position-table__td link"
              @click="handleClickName(entity)"
            >
              <div class="production-task-position-table__name-wrapper">
                <div class="production-task-position-table__name">
                  {{ entity.name }}
                </div>

                <div class="production-task-position-table__state" @click.stop>
                  <AlertTriangle
                    v-if="entity.attention"
                    :text="entity.description"
                  />

                  <DiscontinuedIcon v-if="entity.discontinued" />
                </div>
              </div>
            </YTableTd>

            <!-- № заказа покупателя -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.numberOrder }}
            </YTableTd>

            <!-- Дата по срочности -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.dateUrgency }}
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.dateShipment }}
            </YTableTd>

            <!-- Заказано -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.ordered }}
            </YTableTd>

            <!-- Запланировано по ПЗ -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.planedByProductionTask }}
            </YTableTd>

            <!-- Доступ к планированию по ПЗ -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.accessPlaned }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              class="production-task-position-table__td center link"
              @click="handleOpenOperation(entity)"
            >
              {{ entity.operations }}
            </YTableTd>

            <!-- Готовность в % -->
            <YTableTd class="production-task-position-table__td">
              <div class="production-task-position-table__wrapper">
                <div class="production-task-position-table__progress-wrapper">
                  <YCircularProgress
                    class="production-task-position-table__progress"
                    :percent="entity.readness"
                  />

                  <div class="production-task-position-table__progress-value">
                    {{ entity.readness }} %
                  </div>
                </div>
              </div>
            </YTableTd>

            <!-- Дефицит -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.deficit }}
            </YTableTd>

            <!-- Время изготовления 1 шт ч/мин -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.timeToProduction }}
            </YTableTd>

            <!-- СВОЕ кол-во -->
            <YTableTd class="production-task-position-table__td">
              <div class="production-task-position-table__wrapper">
                <YInputNumber
                  v-model="entity.myQuantity"
                  class="production-task-position-table__input minor"
                  size="small"
                  is-integer
                  :max="entity.ordered"
                  :min="1"
                  @keyup.enter="updateQuantity(entity)"
                />
              </div>
            </YTableTd>

            <!-- Время изготовления СВОЕго ч/мин -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.timeToProductionMyQuantity }}
            </YTableTd>
          </YTableRow>
        </template>
      </Draggable>
      <ModalConfirm
        :open="!!state.selectedEntityForDialog"
        @unmount-close="state.selectedEntityForDialog = null"
        @unmount-confirm="handleChangeQuantity"
      >
        <template #title>Вы уверены?</template>

        <template #default>
          Вы уверены, что хотите изменить кол-во на “{{
            state.selectedEntityForDialog?.myQuantity
          }}”?
        </template>
      </ModalConfirm>
      <Teleport to="body">
        <ModalDetal
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkinOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrdersModal"
          :type="state.selectedEntityType"
          @unmount-close="unmountCloseModal"
        />

        <ModalAddWaybill
          :assembly-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalAddWaybill`"
          :open="state.isShowWaybillModal"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IProductionTaskPosition,
  IProductionTaskPositionQueueItem,
  IProductionTaskPositionTableEmit,
  IProductionTaskPositionTableProps,
  IProductionTaskPositionWithAction
} from '@/components/Production/interface';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import TableImage from '@/UI/TableImage.vue';
import {
  EntityTypes,
  StockOrderType,
  WorkingItemType
} from '@pksep/zod-shared';
import { onMounted, reactive, watch } from 'vue';
import Draggable from 'vuedraggable';

defineOptions({
  name: 'ProductionTaskPositionTable'
});
const { closePopover, state: statePopover, togglePopover } = usePopover();

const props = withDefaults(defineProps<IProductionTaskPositionTableProps>(), {
  dataTestid: 'ProductionTaskPositionTable'
});
const emit = defineEmits<IProductionTaskPositionTableEmit>();

const state = reactive<{
  items: IProductionTaskPositionWithAction[];
  isShowDetalModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowMetalloworkinOperationModal: boolean;
  isShowOrdersModal: boolean;
  isShowWaybillModal: boolean;
  selectedEntityId: number | null;
  selectedEntityType: EntityTypes | null;
  selectedId: number | null;
  selectedEntityForDialog: IProductionTaskPositionWithAction | null;
}>({
  items: [],
  isShowDetalModal: false,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowAssembleOperationModal: false,
  isShowMetalloworkinOperationModal: false,
  isShowOrdersModal: false,
  isShowWaybillModal: false,
  selectedEntityId: null,
  selectedEntityType: null,
  selectedId: null,
  selectedEntityForDialog: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowOrdersModal = false;
  state.isShowWaybillModal = false;
  state.selectedEntityId = null;
  state.selectedEntityType = null;
  state.selectedEntityForDialog = null;
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает событие клика на операции
 * Открывает модальное окно операций
 * @param item
 */
const handleOpenOperation = (item: IProductionTaskPositionWithAction): void => {
  state.selectedId = item.id;

  if (item.stockOrderType === StockOrderType.ass) {
    state.isShowAssembleOperationModal = true;
  }

  if (item.stockOrderType === StockOrderType.metall) {
    state.isShowMetalloworkinOperationModal = true;
  }
};

/**
 * Обрабатывает событие клика по названию
 * Открывает модальное окно с краткой информацией сущности (Сборка, деталь, изделие)
 * @param item
 */
const handleClickName = (item: IProductionTaskPositionWithAction): void => {
  state.selectedEntityId = item.entityId;
  switch (item.entityType) {
    case WorkingItemType.detal:
      state.isShowDetalModal = true;
      break;
    case WorkingItemType.cbed:
      state.isShowCbedModal = true;
      break;
    case WorkingItemType.product:
      state.isShowProductModal = true;
      break;
  }
};

/**
 * Обрабатывает событие клика по заказам
 * @param item
 */
const handleClickOnOrders = (item: IProductionTaskPosition): void => {
  state.selectedId = item.entityId;
  state.selectedEntityType = EntityTypes[item.entityType];
  state.isShowOrdersModal = true;
};

/**
 * Обрабатывает событие перемещения позиции
 * Отправляет новый порядок в родительский компонент
 */
const handleMovedPosition = ({ moved }): void => {
  const quantities: IProductionTaskPositionQueueItem[] = state.items.map(
    (item, idx) => ({
      id: item.id,
      queue: idx
    })
  );

  emit('unmount-change-order', quantities, moved.newIndex);
};

const handleChangeQuantity = (): void => {
  emit(
    'unmount-change-quantity',
    state.selectedEntityForDialog.id,
    state.selectedEntityForDialog.myQuantity
  );
  state.selectedEntityForDialog = null;
};

const updateQuantity = (entity: IProductionTaskPositionWithAction): void => {
  state.selectedEntityForDialog = entity;
};

const init = (): void => {
  state.items = props.items.map(getItemWithAction);
};

/**
 * Обрабатывает клик по кнопке "Комплектация".
 * Открывает модальное окно "Накладная на комлпектацию"
 * @param id
 */
const handleOpenWaybill = (id: number): void => {
  state.selectedId = id;
  state.isShowWaybillModal = true;
};

/**
 * Получаем объект с действием
 * @param item
 */
const getItemWithAction = (
  item: IProductionTaskPosition
): IProductionTaskPositionWithAction => {
  return {
    ...item,
    popover: [
      {
        value: 'Заказы',
        function: () => {
          handleClickOnOrders(item);
        }
      },

      ...(item.stockOrderType === StockOrderType.ass
        ? [
            {
              value: 'Комплектация',
              function: () => {
                if (item.stockOrderType === StockOrderType.ass)
                  handleOpenWaybill(item.stockOrderId);
              }
            }
          ]
        : []),

      {
        value: 'Удалить позицию',
        function: () => {
          emit('unmount-delete', item.id);
        },
        style: {
          color: 'var(--error-dark-color)'
        }
      }
    ]
  };
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.production-task-position-table {
  color: var(--text-color);
}
.production-task-position-table__head-row {
}

th.production-task-position-table__th {
  line-height: 120%;
  height: 66px;
}
.production-task-position-table__th_draggable {
  width: 50px;
}

.production-task-position-table__th_popover {
  width: 28px;
}

.production-task-position-table__th_number {
  width: 70px;
}

.production-task-position-table__th_image,
.production-task-position-table__th_designation,
.production-task-position-table__th_access-count {
  width: 140px;
}

.production-task-position-table__th_name {
  width: 230px;
}

.production-task-position-table__th_number-order {
  width: 110px;
}

.production-task-position-table__th_data-urgency,
.production-task-position-table__th_date-shipment,
.production-task-position-table__th_ordered,
.production-task-position-table__th_operations,
.production-task-position-table__th_deficit,
.production-task-position-table__th_my-quantity {
  width: 100px;
}

.production-task-position-table__th_planned-by-production-task {
  width: 130px;
}

.production-task-position-table__th_readness,
.production-task-position-table__th_time-to-production {
  width: 120px;
}

.production-task-position-table__row {
}

.production-task-position-table__td_draggable {
  cursor: move;
}

.production-task-position-table__wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.production-task-position-table__progress-wrapper {
  display: flex;
  justify-content: space-between;

  width: 7.5ch;
}

.production-task-position-table__progress-value {
}

.production-task-position-table__popover {
}

.production-task-position-table__image {
  --width: 85px;
  --height: 76px;
}

.production-task-position-table__input {
  width: 100%;
}

.production-task-position-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.production-task-position-table__name {
}

.production-task-position-table__state {
  display: flex;
}

.center {
}
.link {
}
</style>
