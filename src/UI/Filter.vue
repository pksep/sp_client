<template>
  <div class="filters" :data-testid="props.dataTestid">
    <p v-if="props.label" :data-testid="`${props.dataTestid}-Label`">
      {{ props.label }}
    </p>
    <button
      :class="[`filters__btn`, { active: state.isSortedByAttention }]"
      :data-testid="`${props.dataTestid}-SortByAttention`"
      @click="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
        }
      "
    >
      Фильтровать по отметке
    </button>
    <button
      :class="[`filters__btn`, { active: state.isSortedByDate }]"
      :data-testid="`${props.dataTestid}-SortByDate`"
      @click="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
        }
      "
    >
      Сортировать по дате создания
    </button>
    <button
      :class="[`filters__btn`, { active: state.isSortedByOwn }]"
      :data-testid="`${props.dataTestid}-SortByOwn`"
      :disabled="props.disableSortByOwn"
      @click="
        () => {
          state.isSortedByOwn = !state.isSortedByOwn;
        }
      "
    >
      Показать мои
    </button>
    <button
      v-if="props.addFilterByDiscontinued"
      :class="[`filters__btn`, { active: state.isDiscontinued }]"
      :data-testid="`${props.dataTestid}-DominatedProduction`"
      @click="
        () => {
          state.isDiscontinued = !state.isDiscontinued;
        }
      "
    >
      Снято с производства
    </button>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';

const emits = defineEmits(['unmount']);

const state = reactive({
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false,
  isDiscontinued: false
});

const props = withDefaults(defineProps<IFilterProps>(), {
  disableSortByOwn: false,
  addFilterByDiscontinued: false,
  dataTestid: 'Filter'
});

watch(
  state,
  () => {
    emits('unmount', {
      isSortedByAttention: state.isSortedByAttention,
      isSortedByDate: state.isSortedByDate,
      isSortedByOwn: state.isSortedByOwn,
      ...(props.addFilterByDiscontinued
        ? { isDiscontinued: state.isDiscontinued }
        : {})
    });
  },
  { deep: true }
);
</script>

<style scoped>
div.filters {
  display: flex;
  flex-direction: row;
  column-gap: 10px;
  flex-wrap: wrap;
  align-items: center;

  p {
    margin: 0;
  }

  & > p {
    margin-right: 15px;
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
  }
}

button.filters__btn {
  cursor: pointer;
  background-color: var(--white);
  color: var(--color-text, #181818);
  border: 1px solid;
  border-color: var(--base-border, #dedede);
  border-radius: 15px;
  outline: 0;
  height: inherit;
  font-size: 14px;
  padding: 8px 10px;
  &:disabled {
    background-color: var(--disabled-background, var(--button-neutral-color));
    color: var(--disabled-color, var(--text-light-color));
    cursor: default;
  }
  &:not(:disabled) {
    &:hover {
      border-color: var(--active, var(--primary-color));
    }
    &.active {
      color: var(--active, var(--primary-color));
      border-color: var(--active, var(--primary-color));
    }
  }
}
</style>
