<template>
  <div class="filters">
    <p v-if="props.label">{{ props.label }}</p>
    <button
      :class="[`filters__btn`, { active: state.isSortedByDate }]"
      @click="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
          state.isClear = state.isSortedByDate;
        }
      "
    >
      Сортировать по дате создания
    </button>
    <button
      :class="[`filters__btn`, { active: state.isSortedByAttention }]"
      @click="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
          state.isClear = state.isSortedByAttention;
        }
      "
    >
      Фильтр по отметке
    </button>

    <button
      :class="[`filters__btn`, { active: state.isSortedByOwn }]"
      :disabled="props.disableSortByOwn"
      @click="
        () => {
          state.isSortedByOwn = !state.isSortedByOwn;
          state.isClear = state.isSortedByOwn;
        }
      "
    >
      Показать мои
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
  isClear: false
});

const props = withDefaults(defineProps<IFilterProps>(), {
  disableSortByOwn: false
});

watch(
  state,
  () => {
    state.isClear =
      state.isSortedByAttention || state.isSortedByDate || state.isSortedByOwn;
    emits('unmount', {
      isSortedByAttention: state.isSortedByAttention,
      isSortedByDate: state.isSortedByDate,
      isSortedByOwn: state.isSortedByOwn
    });
  },
  { deep: true }
);
</script>

<style scoped>
div.filters {
  display: flex;
  flex-direction: row;
  column-gap: 5px;
  flex-wrap: wrap;
  align-items: center;

  p {
    margin: 0 10px 0 0;
  }

  & > p {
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
