<template>
  <ModalRight
    class="modal-worker"
    v-bind="props"
    :data-testid="`${props.dataTestid}`"
    @unmount-close="unmountClose"
  >
    <template #title>Заказ (редактирование)</template>

    <template #default>
      <div
        class="modal-worker__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <div
          class="modal-worker__headers"
          :data-testid="`${props.dataTestid}-Content-Headers`"
        >
          <div
            class="modal-worker__label"
            :data-testid="`${props.dataTestid}-Content-Headers-Label`"
          >
            Дата заказа:
            <span
              class="modal-worker__label-span"
              :data-testid="`${props.dataTestid}-Content-Headers-Label-Span`"
              >{{ state.dateOrder }}</span
            >

            <CopyIcon
              :content="state.dateOrder"
              :data-testid="`${props.dataTestid}-Content-Headers-Label-Copy`"
            />
          </div>

          <div
            class="modal-worker__label"
            :data-testid="`${props.dataTestid}-Content-Headers-LabelOrder`"
          >
            № заказа:
            <span
              class="modal-worker__label-span"
              :data-testid="`${props.dataTestid}-Content-Headers-LabelOrder-Span`"
            >
              {{ state.numberOrder }}
            </span>

            <CopyIcon
              :content="state.numberOrder"
              :data-testid="`${props.dataTestid}-Content-Headers-LabelOrder-Copy`"
            />
          </div>
        </div>

        <div
          class="modal-worker__block"
          :data-testid="`${props.dataTestid}-Content-BlockTable`"
        >
          <div
            class="modal-worker__block-title"
            :data-testid="`${props.dataTestid}-Content-BlockTable-Title`"
          >
            Комплектация ({{ entityLabel }})
          </div>

          <TableStockOrderItems
            class="modal-worker__table"
            :data-testid="`${props.dataTestid}-Content-BlockTable-Table`"
            :items="state.komplect"
            :number-order="state.numberOrder"
            @unmount-changed-items="unmountChangedItems"
            @unmount-search="unmountSearchItems"
            @unmount-select="unmountSelectedItems"
          />
        </div>

        <div
          class="modal-worker__block"
          :data-testid="`${props.dataTestid}-Content-BlockDescription`"
        >
          <div
            class="modal-worker__block-title"
            :data-testid="`${props.dataTestid}-Content-BlockDescription-Title`"
          >
            Описание/Примечание
          </div>

          <YTextarea
            v-model="state.description"
            class="modal-worker__textarea"
            placeholder="Введите описание/примечание"
            type="minor"
            :data-testid="`${props.dataTestid}-Content-BlockDescription-Textarea`"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-worker__buttons"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          class="modal-worker__button"
          type="outline"
          autofocus
          :data-testid="`${props.dataTestid}-Buttons-ButtonCancel`"
          @click="unmountClose"
        >
          Отменить
        </YButton>

        <YButton
          class="modal-worker__button"
          :data-testid="`${props.dataTestid}-Buttons-ButtonSave`"
          @click="handleSave"
        >
          Сохранить
        </YButton>

        <YButton
          class="modal-worker__button modal-worker__button_right"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-ButtonArchive`"
          :disabled="!isSelectedItems"
          @click="handleArchive"
        >
          <template #left-icon>
            <YIcon name="archive" :height="16" :width="16" />
          </template>

          <template #default>Архив</template>
        </YButton>

        <Loader
          v-if="state.loader"
          :data-testid="`${props.dataTestid}-Loader`"
        />

        <ModalConfirm
          data-testid="ModalConfirm"
          :open="state.isShowConfirm"
          @unmount-close="hideConfirm"
          @unmount-confirm="state.confirmFunction"
        >
          <template #title>
            <div :data-testid="`${props.dataTestid}-ConfirmTitle`">Архив</div>
          </template>

          <template #default>
            <div :data-testid="`${props.dataTestid}-ConfirmContent`">
              {{ state.confirmLabel }}
            </div>
          </template>
        </ModalConfirm>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Левый сайдбар с задачами на отгрузку => задача с прочерком в графе дата
 * [DiscoveryConditions]:
 * Кликнул на "задачу, колонку с датой, где прочерк" => "Заказ, Примечание и т д"
 */

import { computed, reactive, watch } from 'vue';
import {
  IModalStockOrderEmit,
  IModalStockOrderProps,
  ITableStockOrderItem
} from '@/components/Sclad/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import {
  ModelStockOrder,
  ModelStockOrderItem,
  StockOrderType
} from '@pksep/zod-shared';
import TableStockOrderItems from '@/components/Sclad/TableStockOrderItems.vue';
import { showMessage } from '@/utils';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import useStockOrder from '@/api/stock-order';
import { isClientError } from '@pksep/reqi';
import { getLocalDate } from '@/utils/date/date-to-locale';

const {
  fetchBannedStockOrder,
  fetchOneStockOrder,
  fetchStockOrderItemDelete,
  fetchUpdateStockOrderItem,
  fetchUpdateStockOrder
} = useStockOrder();

const props = withDefaults(defineProps<IModalStockOrderProps>(), {
  width: '771px',
  dataTestid: 'ModalWorker'
});
const emit = defineEmits<IModalStockOrderEmit>();

const entityLabel = computed(() =>
  state.entityType === StockOrderType.ass ? 'Сборки' : 'Металлообработки'
);

const isSelectedItems = computed(() => state.selectedItemIds.length !== 0);

const state = reactive<{
  loader: boolean;
  stockOrder: ModelStockOrder | null;
  dateOrder: string;
  numberOrder: string;
  description: string;
  komplect: ModelStockOrderItem[];
  selectedItemIds: number[];
  unstageArchiveIds: number[];
  confirmLabel: string;
  isShowConfirm: boolean;
  entityType: StockOrderType;
  confirmFunction: () => Promise<void> | null;
  searchString: string;
  changedItems: ITableStockOrderItem[];
}>({
  loader: false,
  stockOrder: null,
  dateOrder: '',
  description: '',
  komplect: [],
  numberOrder: '',
  selectedItemIds: [],
  unstageArchiveIds: [],
  confirmLabel: '',
  entityType: StockOrderType.ass,
  isShowConfirm: false,
  confirmFunction: null,
  searchString: '',
  changedItems: []
});

const activeKomplectCount = computed(
  () => state.komplect.filter(item => !item.ban).length
);

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountSelectedItems = (ids: number[]): void => {
  state.selectedItemIds = ids;
};

const unmountSearchItems = async (search: string): Promise<void> => {
  state.searchString = search;

  state.stockOrder = await getStockOrder();

  init();
};

const unmountChangedItems = async (
  items: ITableStockOrderItem[]
): Promise<void> => {
  state.changedItems = items;
};

const handleArchiveItems = (): void => {
  state.confirmLabel = 'Вы уверены, что хотите перенести выбранное в архив?';
  state.confirmFunction = handleConfirmArchiveItems;
  showConfirm();
};

const handleArchiveOrder = (): void => {
  state.confirmLabel = 'Вы уверены, что хотите перенести в архив весь заказ?';
  state.confirmFunction = handleArcheveStockOrder;
  showConfirm();
};

const handleArchive = (): void => {
  activeKomplectCount.value === state.selectedItemIds.length
    ? handleArchiveOrder()
    : handleArchiveItems();
};

const handleConfirmArchiveItems = async (): Promise<void> => {
  state.komplect.forEach(item => {
    if (state.selectedItemIds.includes(item.id)) {
      state.unstageArchiveIds.push(item.id);

      item.ban = true;
    }
  });

  state.selectedItemIds = [];

  hideConfirm();

  await arhciveStockOrderItems();
};

const handleSave = async (): Promise<void> => {
  try {
    state.loader = true;
    await Promise.allSettled([updateStockOrder(), updateStockOrderItems()]);

    state.stockOrder = await getStockOrder();
    state.loader = false;

    unmountClose();
    reset();
  } catch (error) {
    console.log('error', error);
  }
};

const showConfirm = (): void => {
  state.isShowConfirm = true;
};

const hideConfirm = (): void => {
  state.isShowConfirm = false;
};

const archiveStockOrderItem = async (
  item: ModelStockOrderItem
): Promise<void> => {
  try {
    await fetchStockOrderItemDelete(item.id);
    emit('unmount-delete-stock-order-item', item);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  }
};

const handleArcheveStockOrder = async (): Promise<void> => {
  if (!state.stockOrder.id) return;

  state.loader = true;
  try {
    await fetchBannedStockOrder(state.stockOrder.id);

    showMessage('', 'Заказ склада перенесен в архив', 's');

    emit('unmount-delete-stock-order', state.stockOrder);
    hideConfirm();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    state.loader = false;
  }
};

const arhciveStockOrderItems = async (): Promise<void> => {
  const promises = [];

  state.stockOrder.items.forEach(item => {
    if (state.unstageArchiveIds.includes(item.id)) {
      promises.push(archiveStockOrderItem(item));
    }
  });

  try {
    await Promise.all(promises);

    init();
  } catch (error) {
    showMessage(
      '',
      'Произошла ошибка при переносе элементов сборки в архив',
      'e'
    );
  }
};

const updateStockOrderItems = async (): Promise<void> => {
  const promises = [];

  state.changedItems.forEach(item => {
    promises.push(
      (async () => {
        const oldItem = JSON.parse(
          JSON.stringify(state.komplect.find(i => i.id === item.id))
        );

        const res = await fetchUpdateStockOrderItem({
          id: item.id,
          countShipments: item.count_shipments
        });

        emit('unmount-change-stock-order-item', res, oldItem);
      })()
    );
  });

  try {
    await Promise.all(promises);

    init();
  } catch (error) {
    console.log(error);

    showMessage('', 'Произошла ошибка при обновление элементов сборки', 'e');
  }
};

const updateStockOrder = async (): Promise<void> => {
  const res = await fetchUpdateStockOrder(props.stockOrderId, {
    description: state.description
  });

  if (res) {
    state.stockOrder.description = res.description;
  }
};

const getStockOrder = async (): Promise<ModelStockOrder> => {
  const stokOrder = await fetchOneStockOrder({
    id: props.stockOrderId,
    itemsSearchString: state.searchString,
    light: false
  });

  return stokOrder;
};

const setUnstageArcgive = (): void => {
  state.komplect.forEach(item => {
    if (state.unstageArchiveIds.includes(item.id)) item.ban = true;
  });
};

const init = (): void => {
  state.dateOrder = getLocalDate(state.stockOrder.date_order, '-');
  state.numberOrder = state.stockOrder.number_order;

  state.komplect = state.stockOrder.items;

  setUnstageArcgive();
};

const resetUnstageArchive = (): void => {
  state.komplect.forEach(item => {
    if (state.unstageArchiveIds.includes(item.id)) item.ban = false;
  });
};

const reset = (): void => {
  state.selectedItemIds = [];

  resetUnstageArchive();
  state.unstageArchiveIds = [];

  state.komplect = state.stockOrder?.items || [];
  state.description = state.stockOrder?.description || '';
  state.searchString = '';
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.stockOrderId) return unmountClose();
      state.loader = true;
      const stokOrder = await getStockOrder();

      state.entityType = stokOrder.type;
      state.loader = false;
      if (!stokOrder) return unmountClose();
      state.stockOrder = stokOrder;
      reset();
      init();
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-worker__content,
.modal-worker__block,
.modal-worker__headers {
  display: flex;
  flex-direction: column;
}

.modal-worker__content {
  gap: 20px;
}

.modal-worker__headers {
  gap: 15px;
}

.modal-worker__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
  color: var(--primary-color);
}

.modal-worker__label-span {
  color: var(--text-color);
}

.modal-worker__block {
  gap: 10px;
}
.modal-worker__block-title {
  font-size: 18px;
}

.modal-worker__buttons {
  position: relative;
  display: flex;
  justify-content: center;
  gap: 20px;
}

button.modal-worker__button {
  gap: 10px;
}

.modal-worker__button_right {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
}

.modal-worker__table {
  max-height: calc(100vh - 520px);
  min-height: 250px;
}

.modal-worker__block button.modal-worker__button {
  padding: 12px 13px;
  align-self: flex-end;
}

.modal-worker__copy {
  cursor: pointer;
}

:deep(.modal-worker__copy:hover path) {
  fill: var(--primary-color);
}

.modal-worker :deep(textarea.input-yui-kit__input) {
  height: 140px !important;
}
</style>
