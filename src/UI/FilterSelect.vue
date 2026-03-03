<template>
  <div
    class="filter_select_component"
    :data-testid="props.dataTestid"
    @click="emits('click')"
  >
    <div
      class="filter_select_component__wrapper"
      :data-testid="`${props.dataTestid}-Wrapper`"
    >
      <span
        :class="{ active: props.isOpenModal }"
        :data-testid="`${props.dataTestid}-Title`"
        >{{ props.title }}</span
      >
      <YTooltip
        class="filter__header-tooltip"
        position="top-center"
        type="blue"
        :data-testid="`${props.dataTestid}-Tooltip`"
        :hint="props.selectedLabel"
        :hint-gap="28"
        :is-can-show="!!props.selectedLabel"
      >
        <YBadges
          class="filter_select_component__wrapper__badge"
          disabled
          :data-testid="`${props.dataTestid}-Tooltip-Badge`"
          :text="props.selectedLabel || defaultValue"
          :type="props.selectedLabel ? 'blue' : 'default'"
        />
      </YTooltip>
      <YButton
        v-if="!!props.selectedLabel"
        class="filter_select_component__wrapper__button"
        size="small"
        type="ghost"
        :data-testid="`${props.dataTestid}-Button-Clear`"
        @click.stop="emits('clear')"
      >
        <YIcon
          name="cross-large"
          :data-testid="`${props.dataTestid}-Cross-Icon`"
        />
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IFilterSelectProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IFilterSelectProps>(), {
  title: 'title:',
  selectedLabel: null,
  dataTestid: 'FilterSelect',
  defaultValue: 'Все'
});

const emits = defineEmits<{
  (e: 'click'): void;
  (e: 'clear'): void;
}>();
</script>

<style scoped>
.filter_select_component {
  display: grid;
  width: fit-content;
  position: relative;

  & .filter_select_component__wrapper {
    display: flex;
    align-items: center;
    width: fit-content;
    border: 1px solid var(--border-color);
    color: var(--text-neutral-color);
    background-color: var(--white);
    transition: 0.3s ease-in-out;
    padding: 0 10px;
    border-radius: 10px;
    cursor: pointer;
    user-select: none;

    &:hover {
      border: 1px solid var(--border-primary-color);
    }

    & span {
      font-size: 14px;
    }

    &:active span,
    & span.active {
      color: var(--border-primary-color);
      transition: all 0.3s;
    }
  }

  & .filter_select_component__wrapper__badge {
    margin: 0 5px;
    & :deep(.badges-text) {
      display: block;
      max-width: 161px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  & .filter_select_component__wrapper__button {
    color: var(--text-neutral-color);
    cursor: pointer;
    background-color: transparent;
    border: 1px solid transparent;
    outline: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    min-height: 20px;
    padding: 0;
  }
}
</style>
