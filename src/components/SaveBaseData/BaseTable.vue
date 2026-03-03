<template>
  <YTableNew class="base-table">
    <template #head>
      <YHeadTableRowNew class="base-table__head-row">
        <YTableTh class="base-table__th base-table__cell">№</YTableTh>
        <YTableTh class="base-table__th base-table__cell"
          >Дата и время</YTableTh
        >
        <YTableTh class="base-table__th base-table__cell"
          >Полное название</YTableTh
        >
        <YTableTh class="base-table__th base-table__cell">Размер</YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="(attr, idx) in attrs"
        :key="idx"
        class="base-table__row"
        :class="{ 'base-table__row_active': attr === state.choosedDb }"
        @click="unmountsChoose(attr)"
      >
        <YTableTd class="base-table__cell base-table__td">
          {{ idx + 1 }}
        </YTableTd>

        <YTableTd class="base-table__cell base-table__td">
          {{ new Date(attr.date).toLocaleDateString() }}
          {{ new Date(attr.date).toLocaleTimeString() }}
        </YTableTd>

        <YTableTd class="base-table__cell base-table__td">{{
          attr.name
        }}</YTableTd>

        <YTableTd class="base-table__cell base-table__td">
          {{ (attr.size / 1000000).toFixed(2) }}МБ
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  IBaseTableEmit,
  IBaseTableProps
} from '@/components/SaveBaseData/interface';
import { IAttrFile } from '@/stores/interfaces/settings';
import { reactive } from 'vue';

defineOptions({
  name: 'BaseTable'
});
defineProps<IBaseTableProps>();
const emit = defineEmits<IBaseTableEmit>();

const state = reactive<{
  choosedDb: IAttrFile | null;
}>({
  choosedDb: null
});

const unmountsChoose = (attr: IAttrFile): void => {
  if (state.choosedDb === attr) {
    state.choosedDb = null;
    emit('unmount-choose', null);
    return;
  }

  state.choosedDb = attr;
  emit('unmount-choose', attr);
};
</script>

<style scoped>
.base-table {
  width: 701px;
  color: #1d2433;
}

.base-table :deep(.table__body) {
  max-height: 58vh;
}
@media (min-height: 881px) {
  .base-table :deep(.table__body) {
    max-height: 65vh;
  }
}
.base-table__head-row {
  --th-vertical-padding: 18.5px;
  --th-horizontal-padding: 0;
}

.base-table__row {
  --td-vertical-padding: 11px;
  transition: background-color 0.2s ease;
  cursor: pointer;
}

.base-table__row:hover,
.base-table__row_active {
  background-color: var(--primary-pressed-light-color);
}

.base-table__cell:nth-child(1) {
  width: 68px;
  max-width: 68px;

  text-align: center;
}

.base-table__cell:nth-child(2) {
  width: 156px;
}

.base-table__cell:nth-child(3) {
  width: 327px;
}

.base-table__cell:nth-child(4) {
  width: 148px;
}
</style>
