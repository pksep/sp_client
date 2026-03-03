<template>
  <YTable class="kits-list-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="kits-list-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="kits-list-table__th kits-list-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-Checkbox`"
        >
          <div
            class="kits-list-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="kits-list-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper-Checkbox`"
              @change="handleTotalSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="kits-list-table__th kits-list-table__th_queue"
          :data-testid="`${dataTestid}-HeadRow-ThQueue`"
        >
          №
        </YTableTh>

        <YTableTh
          class="kits-list-table__th kits-list-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="kits-list-table__th kits-list-table__th_complited"
          :data-testid="`${dataTestid}-HeadRow-ThComplited`"
        >
          Собрано
        </YTableTh>

        <YTableTh
          class="kits-list-table__th kits-list-table__th_employee"
          :data-testid="`${dataTestid}-HeadRow-ThEmployee`"
        >
          Сотрудник
        </YTableTh>

        <YTableTh
          class="kits-list-table__th kits-list-table__th_count"
          :data-testid="`${dataTestid}-HeadRow-ThCount`"
        >
          Кол-во на отгрузку
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(kit, idx) in state.kits"
        :key="kit.id"
        class="kits-list-table__row"
        :data-testid="`${dataTestid}-Row${kit.id}`"
        @mousedown="handleSelect(kit, !kit.isSelected)"
      >
        <YTableTd
          class="kits-list-table__td"
          :data-testid="`${dataTestid}-Row${kit.id}-Checkbox`"
        >
          <div
            class="kits-list-table__wrapper"
            :data-testid="`${dataTestid}-Row${kit.id}-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="kit.isSelected"
              class="kits-list-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-Row${kit.id}-Checkbox-Wrapper-Checkbox`"
              :disabled="kit.isDisabled"
              @change="isSelected => handleSelect(kit, isSelected)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="kits-list-table__td kits-list-table__td_center"
          :data-testid="`${dataTestid}-Row${kit.id}-TdQueue`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <YTableTd
          class="kits-list-table__td kits-list-table__td_center"
          :data-testid="`${dataTestid}-Row${kit.id}-TdNumber`"
        >
          {{ kit.number_order }}
        </YTableTd>

        <YTableTd
          class="kits-list-table__td kits-list-table__td_center"
          :data-testid="`${dataTestid}-Row${kit.id}-TdComplited`"
        >
          {{ kit.kolvo_collected }}
        </YTableTd>

        <YTableTd
          class="kits-list-table__td"
          :data-testid="`${dataTestid}-Row${kit.id}-TdEmployee`"
        >
          {{ kit.user }}
        </YTableTd>

        <YTableTd
          class="kits-list-table__td"
          :data-testid="`${dataTestid}-Row${kit.id}-TdCount`"
        >
          <div
            class="kits-list-table__label"
            :data-testid="`${dataTestid}-Row${kit.id}-TdCount-Label`"
          >
            <YInputNumber
              class="kits-list-table__input minor"
              size="small"
              is-integer
              :data-testid="`${dataTestid}-Row${kit.id}-TdCount-Label-Input`"
              :disabled="!kit.isSelected"
              :max="
                Math.min(
                  kit.kolvo_collected,
                  maxCreateQuantity - totalQuantity + kit.countToReceived
                )
              "
              :min="kit.isSelected ? 1 : 0"
              :model-value="kit.countToReceived"
              @mousedown.stop
              @update:modelValue="value => handleInput(kit, value)"
            />

            <div
              class="kits-list-table__description"
              :data-testid="`${dataTestid}-Row${kit.id}-TdCount-Label-Description`"
            >
              из {{ kit.kolvo_collected }}
            </div>
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IKitTableEmit,
  IKitTableProps,
  ITableKitAssemble
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'KitsListTable'
});

const props = withDefaults(defineProps<IKitTableProps>(), {
  maxCreateQuantity: 0,
  dataTestid: 'KitsListTable'
});
const emit = defineEmits<IKitTableEmit>();

const totalQuantity = computed(() =>
  state.kits.reduce((acc, kit) => acc + kit.countToReceived, 0)
);

const state = reactive<{ kits: ITableKitAssemble[]; isAllSelected: boolean }>({
  kits: [],
  isAllSelected: true
});

/**
 * Отправляет выбранные наборы
 */
const unmountChange = () => {
  const selected = state.kits.filter(kit => kit.isSelected);
  emit('unmount-change', selected);
};

watch(
  () => props.kits,
  () => {
    init();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает клик на общий чекбокс
 * @param isSelected
 */
const handleTotalSelected = (isSelected: boolean): void => {
  const countToReceived = isSelected ? 1 : 0;
  state.kits = state.kits.map(kit => ({
    ...kit,
    isSelected: kit.isDisabled ? false : isSelected,
    countToReceived: kit.isDisabled ? 0 : countToReceived
  }));

  state.isAllSelected = isSelected;

  setDiasbledKits();

  unmountChange();
};

/**
 * Обрабатывает выбор набора
 * @param kit
 * @param isSelected
 */
const handleSelect = (kit: ITableKitAssemble, isSelected: boolean): void => {
  if (!kit.isDisabled) {
    kit.isSelected = isSelected;

    if (!isSelected) kit.countToReceived = 0;
    else kit.countToReceived = 1;
    setTotalCheckbox();

    unmountChange();
  }
};

/**
 * Обрабатывает ввод нового значения
 * @param kit
 * @param newValue
 */
const handleInput = (
  kit: ITableKitAssemble,
  newValue: number | string
): void => {
  const oldValue = kit.countToReceived;
  newValue = Number(newValue);

  if (totalQuantity.value - oldValue + newValue <= props.maxCreateQuantity) {
    kit.countToReceived = Number(newValue);

    setDiasbledKits();

    unmountChange();
  }
};

/**
 * Устанавливает состояние глобального чекбокса
 */
const setTotalCheckbox = (): void => {
  if (state.kits.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.kits.every(
    kit => kit.isSelected || kit.isDisabled
  );
};

const setDiasbledKits = (): void => {
  if (totalQuantity.value >= props.maxCreateQuantity) {
    state.kits = state.kits.map(kit => {
      if (kit.countToReceived === 0) {
        kit.isDisabled = true;
      }

      return kit;
    });
  } else {
    state.kits = state.kits.map(kit => ({ ...kit, isDisabled: false }));
  }
};

/**
 * Инициализирует данные
 */
const init = async (): Promise<void> => {
  let currentQuantity = 0;
  for (const kitOrigin of props.kits) {
    const isSelected = kitOrigin.countToReceived > 0;
    const isMax = currentQuantity >= props.maxCreateQuantity;
    currentQuantity += Number(kitOrigin.countToReceived);

    const kit: ITableKitAssemble = {
      ...kitOrigin,
      isSelected: !isMax && isSelected,
      isDisabled: isMax
    };

    state.kits.push(kit);
  }
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.kits-list-table__th {
  height: 66px;
  line-height: 100%;
}
.kits-list-table__th,
.kits-list-table__td {
  hyphens: auto;
  overflow-wrap: break-word;
}

.kits-list-table__th_checkbox {
  width: 50px;
}

.kits-list-table__th_queue {
  width: 61px;
}

.kits-list-table__th_number {
  width: 140px;
}

.kits-list-table__th_complited {
  width: 110px;
}

.kits-list-table__th_employee {
  width: 185px;
}

.kits-list-table__th_count {
  --th-horizontal-padding: 12px;
  width: 150px;
}

.kits-list-table__td_center {
  text-align: center;
}

.kits-list-table__wrapper {
  display: flex;
  justify-content: center;
}

.kits-list-table__label {
  display: flex;
  align-items: center;
  gap: 5px;
}

.kits-list-table__input {
  width: 100%;
  max-width: 79px;
}

.kits-list-table__description {
  flex-shrink: 0;
}
</style>
