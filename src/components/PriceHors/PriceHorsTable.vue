<template>
  <YTableNew
    class="price-hors-table"
    :date-testId="`PriceHorsTable-${state.id}`"
  >
    <template #head>
      <YHeadTableRowNew
        class="price-hors-table__head-row"
        :date-testId="`PriceHorsTable-${state.id}-HeadRow`"
      >
        <YTableTh
          class="price-hors-table__th price-hors-table__cell"
          :date-testId="`PriceHorsTable-${state.id}-HeadRow-Th-1`"
          >Наименование</YTableTh
        >

        <YTableTh
          class="price-hors-table__th price-hors-table__cell"
          :date-testId="`PriceHorsTable-${state.id}-HeadRow-Th-2`"
          >Ед</YTableTh
        >

        <YTableTh
          class="price-hors-table__th price-hors-table__cell"
          :date-testId="`PriceHorsTable-${state.id}-HeadRow-Th-3`"
          >Значение</YTableTh
        >
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        class="price-hors-table__row"
        :date-testId="`PriceHorsTable-${state.id}-Row`"
      >
        <YTableTd
          class="price-hors-table__td price-hors-table__cell"
          :date-testId="`PriceHorsTable-${state.id}-Row-Td-1`"
          >{{ $tt('views.settings.priceHors') }}</YTableTd
        >

        <YTableTd
          class="price-hors-table__td price-hors-table__cell"
          :date-testId="`PriceHorsTable-${state.id}-Row-Td-2`"
        >
          Рубль
        </YTableTd>

        <YTableTd
          class="price-hors-table__td price-hors-table__cell"
          :date-testId="`PriceHorsTable-${state.id}-Row-Td-3`"
        >
          <YInputNumber
            v-if="model"
            v-model="model.value"
            class="price-hors-table__input"
            min="0"
            size="small"
            :date-testId="`PriceHorsTable-${state.id}-Row-Td-3-Input`"
          />
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { ModelNormHours } from '@pksep/zod-shared';
import { reactive, useId } from 'vue';

defineOptions({
  name: 'PriceHorsTable'
});

const state = reactive<{ id: string }>({
  id: useId()
});

const model = defineModel<ModelNormHours | null>({
  default: (): ModelNormHours => ({
    id: 0,
    value: 0
  })
});
</script>

<style scoped>
.price-hors-table {
  background-color: transparent;
  color: #181818;
}

.price-hors-table__th {
  --th-vertical-padding: 5.5px;
}

.price-hors-table__row {
  min-height: 40px;
  background-color: var(--white);
}

.price-hors-table__td {
  --td-vertical-padding: 4.5px;
}

.price-hors-table__cell:first-child {
  width: 275px;
}

.price-hors-table__cell:nth-child(2) {
  width: 125px;
}

.price-hors-table__cell:last-child {
  width: 160px;
}

.price-hors-table__input {
  width: 100%;
  background-color: var(--primary-hover-light-color);
}
</style>
