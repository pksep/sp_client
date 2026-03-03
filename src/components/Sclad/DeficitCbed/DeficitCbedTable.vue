<template>
  <YTable
    ref="table"
    class="deficit-cbed-table__table"
    :data-testid
    @unmount-paginate="unmountPaginate"
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #head>
      <YHeadTableRow
        class="deficit-cbed-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="deficit-cbed-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-ThCheckbox`"
        >
          <div class="deficit-cbed-table__wrapper">
            <YCheckbox
              v-model="state.isAllSelected"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-ThCheckbox-Checkbox`"
              :disabled="isDisabledAllSelected"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th_popover"
          :data-testid="`${dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="deficit-cbed-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_designation"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_date-urgency"
          :data-testid="`${dataTestid}-HeadRow-ThDateUrgency`"
        >
          Дата срочности
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_date-shipment"
          :data-testid="`${dataTestid}-HeadRow-ThDateShipment`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_deficit"
          :data-testid="`${dataTestid}-HeadRow-ThDeficit`"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_demand"
          :data-testid="`${dataTestid}-HeadRow-ThDemand`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Потребность по заказам"
            :data-testid="`${dataTestid}-HeadRow-ThDemand-Tooltip`"
          >
            Потребность...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_remaining"
          :data-testid="`${dataTestid}-HeadRow-ThRemaining`"
        >
          Остаток
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_status"
          :data-testid="`${dataTestid}-HeadRow-ThStatus`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_min-remaining"
          :data-testid="`${dataTestid}-HeadRow-ThMinRemaining`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Минимальный остаток"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-ThMinRemaining-Tooltip`"
          >
            Мин. остаток
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_recommend-remaining"
          :data-testid="`${dataTestid}-HeadRow-ThRecommendRemaining`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Рекомендуемый остаток"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-ThRecommendRemaining-Tooltip`"
          >
            Рек. остаток
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_time-norm"
          :data-testid="`${dataTestid}-HeadRow-ThTimeNorm`"
        >
          Норма времени на одну единицу ч/мин
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_quantity"
          :data-testid="`${dataTestid}-HeadRow-ThQuantity`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Кол-во (по ум.=рекомендуемому кол-ву)"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-ThQuantity-Tooltip`"
          >
            СВОЕ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_order-by-production"
          :data-testid="`${dataTestid}-HeadRow-ThOrderByProduction`"
        >
          Заказано на производстве
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_real-remaning"
          :data-testid="`${dataTestid}-HeadRow-ThRealRemaining`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Реальный остаток с учетом планируемых отгрузок и планируемого производтсва"
            hint-class="deficit-cbed-table__hint deficit-cbed-table__hint_real-remaining"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThRealRemaining-Tooltip`"
          >
            Реальный остаток...
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="deficit-cbed-table__search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(cbed, inx) of state.items"
        :key="cbed.id"
        class="deficit-cbed-table__row"
        :data-testid="`${dataTestid}-Row${cbed.id}`"
        @mousedown="handleChangeSelectCbed(!cbed.isSelected, cbed)"
      >
        <!-- Checkbox -->
        <YTableTd
          class="deficit-cbed-table__td"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdCheckbox`"
          @click.stop="handleChangeSelectCbed(!cbed.isSelected, cbed)"
          @mousedown.stop
        >
          <div
            class="deficit-cbed-table__wrapper"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="cbed.isSelected"
              size="small"
              :data-testid="`${dataTestid}-Row${cbed.id}-TdCheckbox-Wrapper-Checkbox`"
              @change="value => handleChangeSelectCbed(value, cbed)"
              @click.stop
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <!-- Действия -->
        <YTableTd
          class="deficit-cbed-table__td"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdPopover`"
          @click.stop="togglePopover(cbed.id, $event)"
          @mousedown.stop
        >
          <div class="deficit-cbed-table__wrapper">
            <YPopover
              tooltip="Заказы, Примечание"
              :data-testid="`${dataTestid}-Row${cbed.id}-TdPopover-Popover`"
              :is-show="statePopover.popoverOpen[cbed.id]"
              :options="cbed.popover"
              @close="closePopover(cbed.id)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdIndex`"
        >
          {{ inx + 1 }}
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="deficit-cbed-table__td"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdDesignation`"
        >
          {{ cbed.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="deficit-cbed-table__td"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdName`"
          @click.stop="handleClickOnName(cbed)"
          @mousedown.stop
        >
          <TableNameCell
            :attention="cbed.attention"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdName-TableNameCell`"
            :description="cbed.description"
            :discontinued="cbed.discontinued"
          >
            {{ cbed.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Дата срочности -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdUrgencyDate`"
        >
          {{ cbed.dateByUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdPlanDate`"
        >
          {{ cbed.dateByShipment }}
        </YTableTd>

        <!-- Дефицит -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :class="{
            'deficit-cbed-table__td_normal': cbed.deficit >= 0,
            'deficit-cbed-table__td_red': cbed.deficit < 0
          }"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdDeficit`"
        >
          {{ cbed.deficit }}
        </YTableTd>

        <!-- Потребность по заказам склада -->
        <YTableTd
          class="deficit-cbed-table__td center link"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdDemand`"
          @click.stop="handleClickOnDemand(cbed)"
          @mousedown.stop
        >
          {{ cbed.demand }}
        </YTableTd>

        <!-- Остаток -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdRemaining`"
        >
          {{ cbed.remaining }}
        </YTableTd>

        <!-- Статус -->
        <YTableTd
          class="deficit-cbed-table__td"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdOrderedStatus`"
        >
          <YBadges disabled :text="cbed.status" :type="cbed.statusType" />
        </YTableTd>

        <!-- Минимальный остаток -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdMinStock`"
        >
          {{ cbed.minRemaining }}
        </YTableTd>

        <!-- Рекомендуемый остаток -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdRecStock`"
        >
          {{ cbed?.recommendedRemaining }}
        </YTableTd>

        <!-- Норма времени на одну единицу -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdNormTime`"
        >
          {{ cbed.timeNorm }}
        </YTableTd>

        <!-- СВОЕ -->
        <YTableTd
          class="deficit-cbed-table__td"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdOwnQty`"
        >
          <YInputNumber
            v-model="cbed.myQuantity"
            class="deficit-cbed-table__input minor"
            size="small"
            is-integer
            :data-testid="`${dataTestid}-Row${cbed.id}-TdOwnQty-Input`"
            :min="0"
            @click.stop
            @mousedown.stop
            @update:model-value="value => handleInputCount(cbed, value)"
          />
        </YTableTd>

        <!-- Заказано на производстве -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdOrderedByProduction`"
        >
          {{ cbed.orderedByProduction }}
        </YTableTd>

        <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
        <YTableTd
          class="deficit-cbed-table__td center"
          :class="{
            'deficit-cbed-table__td_normal': cbed.realRemaining >= 0,
            'deficit-cbed-table__td_red': cbed.realRemaining < 0
          }"
          :data-testid="`${dataTestid}-Row${cbed.id}-TdRealStock`"
        >
          {{ cbed.realRemaining }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${dataTestid}-Modal-Description`"
          :open="state.isShowDescriptionModal"
          :parametrs="state.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrderModal"
          :type="EntityTypes.cbed"
          @unmount-change-stock-order-item="unmountChangeStockOrderItem"
          @unmount-close="unmountCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalNeedShipmentsToSclad`"
          :open="state.isShowBelongModal"
          :type="IzdType.cbed"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  IDeficitCbedItem,
  IDeficitCbedTableEmit,
  IDeficitCbedTableItem,
  IDeficitCbedTableProps
} from '@/components/Sclad/DeficitCbed/interface/interface';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import { ITableItemPopover } from '@/UI/interfaces/interfaces';
import ModalDescription from '@/UI/ModalDescription.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import {
  EntityTypes,
  IzdType,
  ModelStockOrder,
  ModelStockOrderItem
} from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'DeficitCbedTable'
});

const props = withDefaults(defineProps<IDeficitCbedTableProps>(), {
  dataTestid: 'DeficitCbedTable'
});
const emit = defineEmits<IDeficitCbedTableEmit>();

const { closePopover, state: statePopover, togglePopover } = usePopover();

const state = reactive<{
  items: IDeficitCbedTableItem[];
  selectedItems: IDeficitCbedTableItem[];
  isAllSelected: boolean;
  searchValue: string;
  selectedId: number | null;
  isShowCbedModal: boolean;
  isShowDescriptionModal: boolean;
  isShowOrderModal: boolean;
  isShowBelongModal: boolean;
  description: string;
}>({
  items: [],
  selectedItems: [],
  isAllSelected: false,
  searchValue: props.searchValue || '',
  selectedId: null,
  isShowCbedModal: false,
  isShowDescriptionModal: false,
  isShowOrderModal: false,
  isShowBelongModal: false,
  description: ''
});

const isDisabledAllSelected = computed(() => {
  return state.items.length === 0;
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountPaginate = (value: boolean): void => {
  emit('unmount-paginate', value);
};

const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

const unmountChangeStockOrderItem = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  emit('unmount-change-stock-order-item', newItem, oldItem);
};

const unmountCloseModal = (): void => {
  state.selectedId = null;
  state.isShowCbedModal = false;
  state.isShowOrderModal = false;
  state.isShowBelongModal = false;
  state.isShowBelongModal = false;
  state.description = '';
  state.isShowDescriptionModal = false;
};

watch(
  () => props.searchValue,
  () => {
    state.searchValue = props.searchValue;
  }
);

watch(
  () => props.items,
  () => {
    initItems();
    setAllSelect();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает клик по ячейки "Наименование"
 *
 * Открывает модальное окно сборки
 * @param cbed
 */
const handleClickOnName = (cbed: IDeficitCbedTableItem): void => {
  state.selectedId = cbed.id;
  state.isShowCbedModal = true;
};

/**
 * Обрабатывает клик по ячейки "Потребность по заказам"
 *
 * Открывает модальное окно принадлежности
 * @param cbed
 */
const handleClickOnDemand = (cbed: IDeficitCbedTableItem): void => {
  state.selectedId = cbed.id;
  state.isShowBelongModal = true;
};

/**
 * Обрабатывает клик по строке "Заказы"
 *
 * Открывает модальное окно с заказами
 * @param cbed
 */
const handleClickOnOrder = (cbed: IDeficitCbedItem): void => {
  state.selectedId = cbed.id;
  state.isShowOrderModal = true;
};

/**
 * Обрабатывает клик по строчке "Примечание"
 *
 * Открывает модальное окно с примечанием
 * @param cbed
 */
const handleClickOnDescription = (cbed: IDeficitCbedItem): void => {
  state.description = cbed.description;
  state.isShowDescriptionModal = true;
};

/**
 * Обрабатывает изменения в колонке "СВОЕ"
 * @param cbed
 * @param value
 */
const handleInputCount = (cbed: IDeficitCbedTableItem, value: string): void => {
  cbed.myQuantity = Number(value);

  if (cbed.isSelected)
    emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
};

/**
 * Иницилизирует items для использования их в таблице
 */
const initItems = (): void => {
  const oldItems: IDeficitCbedTableItem[] = JSON.parse(
    JSON.stringify(state.items)
  );

  // формируем необходимые дополнительные поля
  state.items = props.items.map(item => ({
    ...item,
    ...getPopoverOptions(item),
    // устанавливаем выбор, если он уже был сделан у старых элементов
    isSelected: oldItems.find(i => i.id === item.id)?.isSelected || false
  }));
};

/**
 * Возвращает опции для поповера по сборке
 * @param cbed
 */
const getPopoverOptions = (cbed: IDeficitCbedItem): ITableItemPopover => {
  return {
    popover: [
      {
        value: 'Заказы',
        function: () => {
          handleClickOnOrder(cbed);
        }
      },

      {
        value: 'Примечание',
        function: () => {
          handleClickOnDescription(cbed);
        }
      }
    ]
  };
};

/**
 * Обрабатывает событие нажатия на глобальные checkbox
 * @param isSelected
 */
const handleChangeAllSelected = (isSelected: boolean): void => {
  state.items.forEach(item => {
    item.isSelected = isSelected;
  });

  setSelectedItems();

  emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
};

/**
 * Обрабатывает изменение чекбокса у конкретного элемента
 * @param isSelected
 * @param cbed
 */
const handleChangeSelectCbed = (
  isSelected: boolean,
  cbed: IDeficitCbedTableItem
): void => {
  cbed.isSelected = isSelected;

  setSelectedItems();

  emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
  setAllSelect();
};

/**
 * Устанавливает выбор глобального чекбокса в зависимости от выбора всех остальных элементов в таблицы
 */
const setAllSelect = (): void => {
  if (state.items.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.items.every(product => product.isSelected);
};

/**
 * Устанавливаем выбранные элементы в поле selectedItems
 */
const setSelectedItems = (): void => {
  state.selectedItems = state.items.filter(product => product.isSelected);
};

/**
 * Сбрасывает выбранные элементы
 */
const resetSelectedItems = (): void => {
  state.items.forEach(item => {
    item.isSelected = false;
  });

  state.selectedItems = [];

  setAllSelect();

  emit('unmount-select', state.selectedItems);
};

onMounted(() => {
  initItems();
});

defineExpose({
  resetSelectedItems
});
</script>

<style scoped>
.deficit-cbed-table {
}

.deficit-cbed-table__head-row {
}

th.deficit-cbed-table__th {
  --th-horizontal-padding: 6px;
  line-height: 100%;
  height: 66px;
}

.deficit-cbed-table__th_checkbox {
  width: 50px;
}

.deficit-cbed-table__th_popover {
  width: 28px;
}

.deficit-cbed-table__th_number {
  width: 68px;
}

.deficit-cbed-table__th_designation {
  width: 140px;
}

.deficit-cbed-table__th_name {
  width: 260px;
}

.deficit-cbed-table__th_date-urgency,
.deficit-cbed-table__th_date-shipment {
  width: 100px;
}

.deficit-cbed-table__th_deficit {
  width: 90px;
}

.deficit-cbed-table__th_demand {
  width: 88px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-cbed-table__th_remaining,
.deficit-cbed-table__th_min-remaining,
.deficit-cbed-table__th_recommend-remaining {
  width: 85px;
}

.deficit-cbed-table__th_status {
  width: 101px;
}

.deficit-cbed-table__th_time-norm {
  width: 145px;
}

.deficit-cbed-table__th_quantity {
  width: 80px;
}

.deficit-cbed-table__th_order-by-production,
.deficit-cbed-table__th_real-remaning {
  width: 125px;
}

.deficit-cbed-table__tooltip {
}

.deficit-cbed-table__row {
}

.deficit-cbed-table__td {
  --td-vertical-padding: 4px;
}

.deficit-cbed-table__td_normal {
  color: var(--text-color);
}

.deficit-cbed-table__td_red {
  color: var(--error-dark-color);
}

.deficit-cbed-table__wrapper {
  display: flex;
  justify-content: center;
}

.deficit-cbed-table__input {
  width: 100%;
}

:global(.tooltip-yui-kit__hint.deficit-cbed-table__hint_real-remaining) {
  width: 324px;
}

.deficit-cbed-table__search {
  max-width: 590px;
}
</style>
