<template>
  <YTable
    class="deficit-material-table"
    :data-testid
    @unmount-paginate="
      (isCanPaginate: boolean) => $emit('unmount-paginate', isCanPaginate)
    "
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #head>
      <YHeadTableRow
        class="deficit-material-table__head-row"
        :data-testid="`${dataTestid}-headRow`"
      >
        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-CheckboxTh`"
        >
          <YCheckbox
            v-model="state.isAllSelected"
            class="deficit-material-table__checkbox"
            size="small"
            :data-testid="`${dataTestid}-HeadRow-CheckboxTh-Checkbox`"
            :disabled="isAllSelectDiabled"
            @change="(isSelect: boolean) => handleChangeAllSelect(isSelect)"
          />
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_popover"
          :data-testid="`${dataTestid}-HeadRow-PopoverTh`"
        />

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-NumberTh`"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-NameTh`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_date-urgency"
          :data-testid="`${dataTestid}-HeadRow-DateUrgencyTh`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_date-shipment"
          :data-testid="`${dataTestid}-HeadRow-DateShipmentTh`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_measurement"
          :data-testid="`${dataTestid}-HeadRow-MeasurementTh`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_deficit"
          :data-testid="`${dataTestid}-HeadRow-DeficitTh`"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_demand"
          :data-testid="`${dataTestid}-HeadRow-DemandTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Потребность по заказам склада"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-DemandTh-Tooltip`"
          >
            Потребность...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_remaining"
          :data-testid="`${dataTestid}-HeadRow-RemainingTh`"
        >
          Остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_taking-account-entity"
          :data-testid="`${dataTestid}-HeadRow-TakingAccountEntityTh`"
        >
          С учетом прихода Сб,Изд,Д
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_status"
          :data-testid="`${dataTestid}-HeadRow-StatusTh`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_min-remaining"
          :data-testid="`${dataTestid}-HeadRow-MinRemainingTh`"
        >
          Мин. остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_recommended-remaining"
          :data-testid="`${dataTestid}-HeadRow-RecommendedRemainingTh`"
        >
          Рек. остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_quantity"
          :data-testid="`${dataTestid}-HeadRow-QuantityTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Кол-во (по ум.=рекомендуемому кол-ву)"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-QuantityTh-Tooltip`"
          >
            СВОЕ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_ordered"
          :data-testid="`${dataTestid}-HeadRow-OrderedTh`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_deficit-with-production"
          :data-testid="`${dataTestid}-HeadRow-DeficitWithProductionTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Дефицит с учетом производства"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-DeficitWithProductionTh-Tooltip`"
          >
            Дефицит с учетом произв.
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_real-remaining"
          :data-testid="`${dataTestid}-HeadRow-RealRemainingTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Реальный остаток с учетом планируемых отгрузок и планируемого производства"
            hint-class="deficit-material-table__hint deficit-material-table__hint_real-remaining"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-RealRemainingTh-Tooltip`"
          >
            Реальный остаток...
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="deficit-material-table__search"
        show-history
        :data-testid="`${dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-for="(item, idx) in state.items" :key="item.id">
        <YTableRow
          class="deficit-material-table__row deficit-material-table__row_item"
          @click="handleChangeSelectItem(!item.isSelected, item)"
        >
          <!-- checkbox -->
          <YTableTd
            class="deficit-material-table__td"
            :rowspan="item.unitItems?.length + 1"
          >
            <div class="deficit-material-table__wrapper">
              <YCheckbox
                v-model="item.isSelected"
                class="deficit-material-table__checkbox"
                size="small"
                @change="
                  (isSelect: boolean) => handleChangeSelectItem(isSelect, item)
                "
                @click.stop
              />
            </div>
          </YTableTd>

          <!-- popover -->
          <YTableTd
            class="deficit-material-table__td"
            :rowspan="item.unitItems?.length + 1"
            @click.stop="togglePopover(item.id, $event)"
          >
            <div class="deficit-material-table__wrapper">
              <YPopover
                class="deficit-material-table__popover"
                tooltip="Заказы и др."
                :is-show="statePopover.popoverOpen[item.id]"
                :options="item.popover"
                @close="closePopover(item.id)"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd
            class="deficit-material-table__td center"
            :rowspan="item.unitItems?.length + 1"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="deficit-material-table__td link"
            :rowspan="item.unitItems?.length + 1"
            @click.stop="handleClickOnName(item)"
          >
            <TableNameCell
              class="deficit-material-table__name-cell"
              :attention="item.attention"
              :description="item.description"
              :discontinued="item.discontinued"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Дата по срочности -->
          <YTableTd
            class="deficit-material-table__td center"
            :rowspan="item.unitItems?.length + 1"
          >
            {{ item.dateUrgency }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="deficit-material-table__td center"
            :rowspan="item.unitItems?.length + 1"
          >
            {{ item.dateShipment }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="unit of item.unitItems"
          :key="`${item.id}-${unit.measurement}`"
          class="deficit-material-table__row deficit-material-table__row_unit"
          @click="handleChangeSelectItem(!item.isSelected, item)"
        >
          <!-- ЕИ -->
          <YTableTd class="deficit-material-table__td center">
            {{ unit.measurement }}
          </YTableTd>

          <!-- Дефицит -->
          <YTableTd
            class="deficit-material-table__td center"
            :class="{
              'deficit-material-table__td_deficit': unit.deficit < 0
            }"
          >
            {{ unit.deficit }}
          </YTableTd>

          <!-- Потребность по заказам склада -->
          <YTableTd
            class="deficit-material-table__td center link"
            @click.stop="handleClickOnDemand(item)"
          >
            {{ unit.demand }}
          </YTableTd>

          <!-- Остаток -->
          <YTableTd class="deficit-material-table__td center">
            {{ unit.remaining }}
          </YTableTd>

          <!-- С учетом прихода сб, изд, д -->
          <YTableTd class="deficit-material-table__td center">
            {{ unit.takingAccountEntity }}
          </YTableTd>

          <!-- Статус -->
          <YTableTd class="deficit-material-table__td">
            <YBadges
              class="deficit-material-table__badges"
              disabled
              :text="unit.status"
              :type="unit.statusType"
            />
          </YTableTd>

          <!-- Минимальный остаток -->
          <YTableTd class="deficit-material-table__td center">
            {{ unit.minRemaining }}
          </YTableTd>

          <!-- Рекомендуемый остаток -->
          <YTableTd class="deficit-material-table__td center">
            {{ unit.recommendedRemaining }}
          </YTableTd>

          <!-- СВОЕ -->
          <YTableTd class="deficit-material-table__td" @click.stop>
            <YInputNumber
              v-model="unit.myQuantity"
              class="deficit-material-table__input minor"
              size="small"
              @update:modelValue="value => handleInputCount(unit, value)"
            />
          </YTableTd>

          <!-- Заказано -->
          <YTableTd class="deficit-material-table__td center">
            {{ unit.ordered }}
          </YTableTd>

          <!-- Дефицит с учетоим производства -->
          <YTableTd
            class="deficit-material-table__td center"
            :class="{
              'deficit-material-table__td_deficit':
                unit.deficitWithProduction < 0
            }"
          >
            {{ unit.deficitWithProduction }}
          </YTableTd>

          <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
          <YTableTd
            class="deficit-material-table__td center"
            :class="{
              'deficit-material-table__td_deficit': unit.realReamining < 0
            }"
          >
            {{ unit.realReamining }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalMaterialInformation
          :id="state.selectedId"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedId"
          :open="state.isShowBelonginModal"
          :type="IzdType.material"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :open="state.isShowOrderModal"
          :type="EntityTypes.material"
          @unmount-close="unmountCloseModal"
        />

        <ModalDescription
          :open="state.isShowDescriptionModal"
          :parametrs="state.description"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import {
  IDeficitMaterialTableEmit,
  IDeficitMaterialItem,
  IDeficitMaterialItemWithActions,
  IDeficitMaterialTableProps,
  IDeficitMaterialUnitItem
} from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import ModalDescription from '@/UI/ModalDescription.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { EntityTypes, IzdType } from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'DeficitMaterialTable'
});

const { closePopover, togglePopover, state: statePopover } = usePopover();
const props = withDefaults(defineProps<IDeficitMaterialTableProps>(), {
  dataTestid: 'DeficitMaterialTable'
});

const emits = defineEmits<IDeficitMaterialTableEmit>();

const state = reactive<{
  items: IDeficitMaterialItemWithActions[];
  isAllSelected: boolean;
  selectedItems: IDeficitMaterialItem[];
  selectedId: number | number;
  isShowMaterialModal: boolean;
  isShowBelonginModal: boolean;
  isShowOrderModal: boolean;
  isShowDescriptionModal: boolean;
  searchValue: string;
  description: string;
}>({
  items: [],
  isAllSelected: false,
  selectedItems: [],
  selectedId: null,
  isShowMaterialModal: false,
  isShowBelonginModal: false,
  isShowOrderModal: false,
  isShowDescriptionModal: false,
  searchValue: props.searchValue || '',
  description: ''
});

const isAllSelectDiabled = computed(() => {
  return state.items.length === 0 ? true : false;
});

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

const unmountCloseModal = (): void => {
  state.selectedId = null;
  state.description = '';
  state.isShowMaterialModal = false;
  state.isShowBelonginModal = false;
  state.isShowOrderModal = false;
  state.isShowDescriptionModal = false;
};

const unmountSearch = (value: string): void => {
  emits('unmount-search', value);
};

const handleClickOnName = (material: IDeficitMaterialItemWithActions): void => {
  state.selectedId = material.id;
  state.isShowMaterialModal = true;
};

const handleClickOnDemand = (
  meterial: IDeficitMaterialItemWithActions
): void => {
  state.selectedId = meterial.id;
  state.isShowBelonginModal = true;
};

/**
 * Обрабатывает изменение селекта у элемента
 * @param isSelected
 * @param item
 */
const handleChangeSelectItem = (
  isSelected: boolean,
  item: IDeficitMaterialItemWithActions
): void => {
  item.isSelected = isSelected;

  setSelectedItems();

  emits('unmount-select', state.selectedItems);

  setAllSelect();
};

/**
 * Обрабатывает изменение глобального селекта
 * @param isSelect
 */
const handleChangeAllSelect = (isSelect: boolean): void => {
  state.items.forEach(product => {
    product.isSelected = isSelect;
  });

  setSelectedItems();

  emits('unmount-select', state.selectedItems);
};

/**
 * Устанавливает глобальному селекту значение в зависимости выбранны все или нет
 */
const setAllSelect = (): void => {
  if (state.items.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.items.every(item => item.isSelected);
};

/**
 * Обрабатывает изменения input
 * @param item
 * @param value
 */
const handleInputCount = (
  item: IDeficitMaterialUnitItem,
  value: number
): void => {
  item.myQuantity = value;

  emits('unmount-select', state.selectedItems);
};

/**
 * Устанавливает выбранные  id в переменную
 */
const setSelectedItems = (): void => {
  state.selectedItems = state.items.filter(item => item.isSelected);
};

const init = (): void => {
  const oldItems: IDeficitMaterialItemWithActions[] = JSON.parse(
    JSON.stringify(state.items)
  );

  const originItems: IDeficitMaterialItem[] = JSON.parse(
    JSON.stringify(props.items)
  );

  state.items = originItems.map(item => ({
    ...item,
    isSelected: oldItems.find(i => i.id === item.id)?.isSelected || false,
    popover: [
      {
        value: 'Заказы',
        function: () => {
          state.selectedId = item.id;
          state.isShowOrderModal = true;
        }
      },
      {
        value: 'Примечание',
        function: () => {
          state.description = item.description;
          state.isShowDescriptionModal = true;
        }
      }
    ]
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.deficit-material-table {
}
.deficit-material-table__head-row {
}

th.deficit-material-table__th {
  --th-horizontal-padding: 4px;
  line-height: 100%;
  height: 66px;
}
.deficit-material-table__th_checkbox {
  width: 50px;
}

.deficit-material-table__th_popover {
  width: 28px;
}

.deficit-material-table__th_number {
  width: 68px;
}

.deficit-material-table__th_name {
  width: 260px;
}

.deficit-material-table__th_date-urgency,
.deficit-material-table__th_date-shipment,
.deficit-material-table__th_taking-account-entity,
.deficit-material-table__th_ordered {
  width: 100px;
}

.deficit-material-table__th_measurement,
.deficit-material-table__th_quantity {
  width: 80px;
}

.deficit-material-table__th_quantity {
  width: 100px;
}

.deficit-material-table__th_deficit {
  width: 90px;
}

.deficit-material-table__th_demand {
  width: 88px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-material-table__th_remaining,
.deficit-material-table__th_min-remaining,
.deficit-material-table__th_recommended-remaining {
  width: 85px;
}

.deficit-material-table__th_status {
  width: 110px;
}

.deficit-material-table__th_deficit-with-production,
.deficit-material-table__th_real-remaining {
  width: 125px;
}

.deficit-material-table__checkbox {
}

.deficit-material-table__row {
}

.deficit-material-table__row_item:first-child:has(
    + .deficit-material-table__row_unit
  )
  + .deficit-material-table__row_unit
  .deficit-material-table__td {
  border-top: 0.5px transparent solid;
}

.deficit-material-table__row_unit .deficit-material-table__td {
  border-left: 0.5px var(--border-color) solid;
}

.deficit-material-table__row_item:has(
    + .deficit-material-table__row_unit:last-child
  )
  .deficit-material-table__td {
  border-bottom: 0.5px var(--border-color) solid;
}

.deficit-material-table__td {
}

.deficit-material-table__td_deficit {
  color: var(--error-dark-color);
}

.deficit-material-table__wrapper {
  display: flex;
  justify-content: center;
}

.deficit-material-table__popover {
}

.deficit-material-table__badges {
}

.deficit-material-table__input {
  width: 100%;
}

.deficit-material-table .deficit-material-table__tooltip {
  width: 100%;
}

:global(.deficit-material-table__hint_real-remaining) {
  width: 324px !important;
}

.deficit-material-table .deficit-material-table__search {
  position: sticky !important;
  left: 10px;
  max-width: 580px;
}
</style>
