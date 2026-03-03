<template>
  <YTable
    class="stock-order-supply-table"
    :data-testid="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="stock-order-supply-table__head"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_checkbox"
          :data-testid="`${props.dataTestid}-HeadRow-ThCheckbox`"
        >
          <div
            class="stock-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-ThCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="stock-order-supply-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-HeadRow-ThCheckbox-Wrapper-Checkbox`"
              :disabled="isDisabledTotalSelect"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_popover"
          :data-testid="`${props.dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_number"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_image"
          :data-testid="`${props.dataTestid}-HeadRow-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_designation"
          :data-testid="`${props.dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_name"
          :data-testid="`${props.dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_on-storage"
          :data-testid="`${props.dataTestid}-HeadRow-ThOnStorage`"
        >
          На складе
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_shipment-from-company"
          :data-testid="`${props.dataTestid}-HeadRow-ShipmentFromCompany`"
        >
          Заказано у покупателя
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_min-remaining"
          :data-testid="`${props.dataTestid}-HeadRow-ThMinRemaining`"
        >
          <YTooltip
            class="stock-order-supply-table__tooltip"
            hint="Минимальный остаток"
            position="top-left"
            :data-testid="`${props.dataTestid}-HeadRow-ThMinRemaining-Tooltip`"
          >
            Мин. остаток
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_shipmet-from-production"
          :data-testid="`${props.dataTestid}-HeadRow-ThShipmentFromProduction`"
        >
          Заказано на производстве
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="stock-order-supply-table__search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="stock-order-supply-table__row"
        :data-testid="`${props.dataTestid}-Row${idx}`"
        @mousedown.left="handleSelect(!item.isSelected, item)"
      >
        <!-- Состояние выбора -->
        <YTableTd
          class="stock-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdCheckbox`"
        >
          <div
            class="stock-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-TdCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="item.isSelected"
              class="stock-order-supply-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-Row${idx}-TdCheckbox-Wrapper-Checkbox`"
              @change="isSelected => handleSelect(isSelected, item)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <!-- Действия -->
        <YTableTd
          class="stock-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdPopover`"
          @click.stop="togglePopover(item.id, $event)"
          @mousedown.stop
        >
          <div
            class="stock-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-TdPopover-Wrapper`"
          >
            <YPopover
              class="stock-order-supply-table__popover"
              tooltip="Заказы"
              :data-testid="`${props.dataTestid}-Row${idx}-TdPopover-Wrapper-Popover`"
              :is-show="statePopover.popoverOpen[item.id]"
              :options="item.popover"
              @click.stop
              @close="closePopover(item.id)"
            />
          </div>
        </YTableTd>

        <!-- Порядковый номер -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdNumber`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd
          class="stock-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdImage`"
        >
          <TableImage
            class="stock-order-supply-table__image"
            :ava-alt="item.name"
            :ava-path="item.image"
            :data-testid="`${props.dataTestid}-Row${idx}-TdImage-Wrapper-Image`"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdDesignation`"
        >
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="stock-order-supply-table__td link"
          :data-testid="`${props.dataTestid}-Row${idx}-TdName`"
          @click="handleClickName(item.id)"
          @mousedown.stop
        >
          {{ item.name }}
        </YTableTd>

        <!-- На складе -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdOnStorage`"
        >
          {{ item.onStorage }}
        </YTableTd>

        <!-- Заказано у покупателя -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdOrderedFromCompany`"
        >
          {{ item.orderedFromCompany }}
        </YTableTd>

        <!-- Мин. остаток -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdMinRemeining`"
        >
          {{ item.minRemeining }}
        </YTableTd>

        <!-- Заказано на производстве -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdOrderedOnProduction`"
        >
          {{ item.orderedOnProduction }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Product`"
          :open="state.isShowProduct"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Cbed`"
          :open="state.isShowCbed"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          v-if="state.isShowDetal && state.selectedId"
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Detal`"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedId"
          :key="state.keyOrders"
          :data-testId="`${props.dataTestid}-Modal-ShipmentsToIzed`"
          :type="EntityTypes[props.type]"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import {
  IStockOrderSupplyTableProps,
  IStockOrderSupplyTableItem,
  IStockOrderSupplyEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import TableImage from '@/UI/TableImage.vue';
import { EntityTypes } from '@pksep/zod-shared';
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'StockOrderSupplyTable'
});

const { state: statePopover, closePopover, togglePopover } = usePopover();

const props = withDefaults(defineProps<IStockOrderSupplyTableProps>(), {
  dataTestid: 'StockOrderSupplyTable'
});
const emit = defineEmits<IStockOrderSupplyEmit>();

const selectedIds = computed<number[]>(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const isDisabledTotalSelect = computed(() => state.items.length === 0);

const state = reactive<{
  items: IStockOrderSupplyTableItem[];
  isTotalSelect: boolean;
  selectedId: number | null;
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowDetal: boolean;
  isShowOrders: boolean;
  keyOrders: number | null;
}>({
  items: [],
  isTotalSelect: false,
  selectedId: null,
  isShowCbed: false,
  isShowDetal: false,
  isShowProduct: false,
  isShowOrders: false,
  keyOrders: null
});

/**
 * Обрабатывает скролл таблицы
 * @param event
 */
const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

/**
 * Обрабатывает изменения поиска
 * @param value
 */
const unmountSearch = (value: string): void => emit('unmount-search', value);

/**
 * Обрабатывае выбор элементов в таблице
 */
const unmountSelect = (): void => {
  const selectedItems = state.items
    .filter(item => item.isSelected)
    .map(item => item.id);

  emit('unmount-select', selectedItems);
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowCbed = false;
  state.isShowDetal = false;
  state.isShowProduct = false;
  state.selectedId = 0;
};

watch([() => props.items, () => props.hidedIds], () => {
  init();
});

/**
 * Обрабатывае нажатие на заказы в меню действий
 */
const handleClickOrders = (id: number): void => {
  state.selectedId = id;
  state.isShowOrders = true;
  state.keyOrders = random(1, 999);
};

/**
 * Обрабатывает клик по наименованию, открывает модальное окно с краткой информацией
 * @param id
 */
const handleClickName = (id: number): void => {
  state.selectedId = id;

  switch (props.type) {
    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;
    case EntityTypes.product:
      state.isShowProduct = true;
      break;
    case EntityTypes.detal:
    case EntityTypes.material:
      state.isShowDetal = true;
      break;
  }
};

/**
 * Обрабатывает клик на глобальном выборе
 */
const handleTotalSelect = (): void => {
  state.isTotalSelect = !state.isTotalSelect;

  state.items.forEach(item => (item.isSelected = state.isTotalSelect));

  unmountSelect();
};

/**
 * Обрабатывает изменение состояния выбора у элемента
 * @param isSelected
 * @param item
 */
const handleSelect = (
  isSelected: boolean,
  item: IStockOrderSupplyTableItem
): void => {
  item.isSelected = isSelected;

  setTotalSelect();
  unmountSelect();
};

/**
 * Проверяет и устанавливает состояние глобального чекбокса в зависимости от выбранных элементов
 */
const setTotalSelect = (): void => {
  let isAllSelected = state.items.length === 0 ? false : true;
  if (isAllSelected) isAllSelected = state.items.every(item => item.isSelected);

  state.isTotalSelect = isAllSelected;
};

const getTableItems = (): IStockOrderSupplyTableItem[] => {
  const sorted = props.hidedIds
    ? props.items.filter(item => !props.hidedIds.includes(item.id))
    : props.items;

  const result = sorted.map<IStockOrderSupplyTableItem>(item => ({
    ...item,
    isSelected: false,
    popover: [
      {
        value: 'Заказы',
        function: () => {
          handleClickOrders(item.id);
        }
      }
    ]
  }));

  return result;
};

/**
 * Инициализирует данные при получение items
 */
const init = (): void => {
  // сохраняем старые выбранные id
  const oldSelectedIds = JSON.parse(JSON.stringify(selectedIds.value));

  // получаем форматированные данные для таблицы
  state.items = getTableItems();

  // если ранее элемент с подобным id был выбран, то устанавливаем ему состояния выбора
  state.items.forEach(item => {
    if (oldSelectedIds.includes(item.id)) {
      item.isSelected = true;
    }
  });

  setTotalSelect();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.stock-order-supply-table__th {
  height: 66px;
  --th-horizontal-padding: 3px;
  line-height: 120%;
}

.stock-order-supply-table .stock-order-supply-table__tooltip {
  width: auto;
}

.stock-order-supply-table__th_checkbox {
  width: 50px;
}

.stock-order-supply-table__th_popover {
  width: 28px;
}

.stock-order-supply-table__th_number {
  width: 45px;
}

.stock-order-supply-table__th_designation,
.stock-order-supply-table__th_image {
  width: 135px;
}

.stock-order-supply-table__th_name {
  width: 320px;
}

.stock-order-supply-table__th_on-storage {
  width: 100px;
}

.stock-order-supply-table__th_shipment-from-company {
  width: 120px;
}

.stock-order-supply-table__th_min-remaining {
  width: 90px;
}

.stock-order-supply-table__th_shipmet-from-production {
  width: 110px;
}

.stock-order-supply-table__th_quantity {
  width: 110px;
}

.stock-order-supply-table__search {
  max-width: 655px;
}

.stock-order-supply-table__td {
  --td-vertical-padding: 11px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.stock-order-supply-table__wrapper {
  display: flex;
  justify-content: center;
}

.stock-order-supply-table__input {
  width: 100%;
}
.stock-order-supply-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}
</style>
