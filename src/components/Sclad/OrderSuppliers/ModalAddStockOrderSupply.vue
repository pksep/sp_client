<template>
  <TemplateModalOrderSuppliers
    v-bind="props"
    class="modal-add-stock-order-supply"
    :action-disabled="saveDisabled"
    :data-testid="`${props.dataTestid}`"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-save="unmountStartProduction"
  >
    <template #title>{{ titleLabel }} </template>

    <template #default>
      <div
        class="modal-add-stock-order-supply__main"
        :data-testid="`${props.dataTestid}-Main`"
      >
        <div
          class="modal-add-stock-order-supply__content"
          :data-testid="`${props.dataTestid}-Main-Content`"
        >
          <div
            class="modal-add-stock-order-supply__table-block"
            :data-testid="`${props.dataTestid}-Main-Content-Block1`"
          >
            <ContrastBlock
              class="modal-add-stock-order-supply__table-wrapper"
              :data-testid="`${props.dataTestid}-Main-Content-Block-TableWrapper1`"
            >
              <StockOrderSupplyTable
                class="modal-add-stock-order-supply__table"
                :data-testid="`${props.dataTestid}-Main-Content-Block-TableWrapper-Table1`"
                :hided-ids="choosedIds"
                :items="stateTable.items"
                :type="typeItem"
                @unmount-scroll="callPagination"
                @unmount-search="unmountSearch"
                @unmount-select="unmountSelectRemain"
              />
            </ContrastBlock>

            <YButton
              class="modal-add-stock-order-supply__button"
              size="small"
              :data-testid="`${props.dataTestid}-Main-Content-Block-Button`"
              :disabled="!isSelectedItems"
              @click="handleClickChoose"
            >
              Выбрать
            </YButton>
          </div>

          <div
            v-if="state.choosedItems.length > 0"
            class="modal-add-stock-order-supply__block"
            :data-testid="`${props.dataTestid}-Main-Content-Block2`"
          >
            <h4
              class="modal-add-stock-order-supply__block-title"
              :data-testid="`${props.dataTestid}-Main-Content-Block-BlockTitle2`"
            >
              Выбранные позиции
            </h4>

            <StockChoosedOrderSupplyTable
              class="modal-add-stock-order-supply__choosed-table"
              :data-testid="`${props.dataTestid}-Main-Content-Block-ChoosedTable2`"
              :items="state.choosedItems"
              :type="typeItem"
              @unmount-change-item="unmountChangeChoosedItem"
              @unmount-delete-item="unmountDeleteChoosedItem"
            />
          </div>
        </div>

        <div
          class="modal-add-stock-order-supply__block"
          :data-testid="`${props.dataTestid}-Main-Content-Block3`"
        >
          <h4
            class="modal-add-stock-order-supply__block-title"
            :data-testid="`${props.dataTestid}-Main-Content-Block-BlockTitle3`"
          >
            Описание/Примечание
          </h4>

          <YTextarea
            v-model="state.description"
            class="modal-add-stock-order-supply__textarea minor"
            placeholder="Введите примечание"
            :data-testid="`${props.dataTestid}-Main-Content-Block-Textarea3`"
          />
        </div>
      </div>
    </template>
  </TemplateModalOrderSuppliers>
</template>

<script setup lang="ts">
import useStartProduction from '@/components/Sclad/Complect/extensions/use-start-production';
import useStockOrderSupplyTable from '@/components/Sclad/OrderSuppliers/extensions/use-stock-order-supply-table';
import {
  IModalAddStockOrderSupplyEmit,
  IModalAddStockOrderSupplyProps,
  IStockOrderSupplyChoosedItem
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import StockChoosedOrderSupplyTable from '@/components/Sclad/OrderSuppliers/StockChoosedOrderSupplyTable.vue';
import StockOrderSupplyTable from '@/components/Sclad/OrderSuppliers/StockOrderSupplyTable.vue';
import TemplateModalOrderSuppliers from '@/components/Sclad/OrderSuppliers/TemplateModalOrderSuppliers.vue';
import { useAuthStore } from '@/stores/auth';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { EntityTypes, IzdType } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'ModalAddStockOrderSupply'
});
const authStore = useAuthStore();
const {
  getWorkersData,
  getWorkersComplect,
  startProduction,
  getNumberOrder,
  dateOrder
} = useStartProduction();

const props = withDefaults(defineProps<IModalAddStockOrderSupplyProps>(), {
  dataTestid: 'ModallAddStockOrderSupply'
});
const emit = defineEmits<IModalAddStockOrderSupplyEmit>();

const {
  callPagination,
  fetchEntities,
  resetFilter,
  state: stateTable
} = useStockOrderSupplyTable(() => props.typeItem, {
  decorators: {
    fetch: <T extends (...args: any[]) => Promise<any>>(calle: T) => {
      return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
        try {
          state.loader = true;

          return calle(...args);
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

// Доступ пользователя
const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'orderingSuppliers',
    true
  )
);

// Заголовок
const titleLabel = computed<string>(() => {
  let label = '';
  switch (props.typeItem) {
    case EntityTypes.detal:
      label = 'Создание заказа на металлообработку';
      break;

    case EntityTypes.product:
      label = 'Создание заказа на сборку';
      break;

    case EntityTypes.cbed:
      label = 'Создание заказа на сборку';
      break;

    default:
      label = 'Создание заказа на сборку';
      break;
  }

  label += ' № ' + state.numberOrder + ' от ' + dateOrder;
  return label;
});

// выбранны ли элементы
const isSelectedItems = computed<boolean>(
  () =>
    state.selectedItemsId.filter(id => !choosedIds.value.includes(id)).length >
    0
);

const izdTypeValue = computed(() => {
  switch (props.typeItem) {
    case EntityTypes.cbed:
      return IzdType.cbed;

    case EntityTypes.product:
      return IzdType.product;

    case EntityTypes.detal:
    case EntityTypes.material:
      return IzdType.detal;

    default:
      return IzdType.detal;
  }
});

// статус возможности запустить производство
const saveDisabled = computed(
  () =>
    !hasAccess.value ||
    state.choosedItems.length === 0 ||
    state.choosedItems.every(item => item.myQuantity === 0)
);

const choosedIds = computed(() => state.choosedItems.map(item => item.id));

const state = reactive<{
  selectedItemsId: number[];
  choosedItems: IStockOrderSupplyChoosedItem[];
  description: string;
  loader: boolean;
  numberOrder: string;
  isShowStartModal: boolean;
}>({
  selectedItemsId: [],
  loader: false,
  description: '',
  isShowStartModal: false,
  choosedItems: [],
  numberOrder: ''
});

const unmountClose = (): void => emit('unmount-close');
const unmountEndAnimation = (): void => emit('unmount-end-animation');

/**
 * Обрабатывает изменение поиска
 * @param value
 */
const unmountSearch = (value: string): void => {
  stateTable.searchString = value;
};

/**
 * Обрабатывает выбор элементов в таблице
 * @param selectedItemsId
 */
const unmountSelectRemain = (selectedItemsId: number[]) => {
  state.selectedItemsId = selectedItemsId;
};

/**
 * Удаляет выбранный элемент из списка
 * @param id
 */
const unmountDeleteChoosedItem = (id: number): void => {
  state.choosedItems = state.choosedItems.filter(item => item.id !== id);
  state.selectedItemsId = state.selectedItemsId.filter(
    selectedId => id !== selectedId
  );
};

/**
 * Обрабатывает изменеие СВОЕ кол-ва
 * @param data
 */
const unmountChangeChoosedItem = (data: {
  id: number;
  myQuantity: number;
}): void => {
  const item = state.choosedItems.find(item => item.id === data.id);
  if (item) item.myQuantity = data.myQuantity;
};

/**
 * Создает новый заказ
 */
const unmountStartProduction = async (): Promise<void> => {
  // подготавливаем данные
  const workersData = await getWorkersData({
    description: state.description,
    type: izdTypeValue.value
  });
  const workersComplect = getWorkersComplect(state.choosedItems);

  // создаем заказ
  const res = await startProduction({
    workersData,
    workersComplect
  });

  if (res) {
    emit('unmount-create-stock-order', res);
    emit('unmount-close');
  }
};

/**
 * Обрабатывает клик на кнопку "Выбрать"
 */
const handleClickChoose = (): void => {
  state.choosedItems = state.choosedItems.concat(
    stateTable.items
      .filter(item => state.selectedItemsId.includes(item.id))
      .map(item => ({
        ...item,
        myQuantity: 0
      }))
  );
};

/**
 * Инициализирует данные в модальном окне
 */
const init = async (): Promise<void> => {
  await fetchEntities();
  state.numberOrder = await getNumberOrder();
};

/**
 * Сбрасывает данные в модальном окне
 */
const reset = (): void => {
  resetFilter();
  state.selectedItemsId = [];
  state.choosedItems = [];
  state.description = '';
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-add-stock-order-supply__main,
.modal-add-stock-order-supply__table-block,
.modal-add-stock-order-supply__block,
.modal-add-stock-order-supply__content {
  display: flex;
  flex-direction: column;
}
.modal-add-stock-order-supply__block,
.modal-add-stock-order-supply__content {
  gap: 15px;
}
.modal-add-stock-order-supply__main {
  gap: 20px;
}
.modal-add-stock-order-supply__block,
.modal-add-stock-order-supply__table-block {
  gap: 10px;
}

.modal-add-stock-order-supply__table {
  height: 626px;
}

.modal-add-stock-order-supply__table-block
  .modal-add-stock-order-supply__button {
  align-self: flex-end;
}

.modal-add-stock-order-supply__table-wrapper:has(
    .scroll-wrapper__track_vertical
  ) {
  padding: 15px 6px 15px 15px;
}

.modal-add-stock-order-supply__block-title {
  font-size: 18px;
  font-weight: 400;
  margin: 0;
}

.modal-add-stock-order-supply__textarea {
  max-width: 698px;
}

:deep(
    fieldset.input-yui-kit.modal-add-stock-order-supply__textarea
      .input-yui-kit__input
  ) {
  height: 140px;
}
</style>
