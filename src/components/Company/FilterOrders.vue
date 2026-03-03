<template>
  <div class="filters" :data-testid="`${props.dataTestid}`">
    <p v-if="props.label" :data-testid="`${props.dataTestid}-Label`">
      {{ props.label }}
    </p>
    <button
      :class="[
        `filters__btn`,
        { active: state.selected === EnumCompanyType.provider }
      ]"
      :data-testid="`${props.dataTestid}-ProviderFilter`"
      :disabled="!props.type.includes(EnumCompanyType.provider)"
      @click="
        () => {
          state.selected = EnumCompanyType.provider;
        }
      "
    >
      Поставки компании
    </button>
    <button
      :class="[
        `filters__btn`,
        { active: state.selected === EnumCompanyType.buyer }
      ]"
      :data-testid="`${props.dataTestid}-BuyerFilter`"
      :disabled="!props.type.includes(EnumCompanyType.buyer)"
      @click="
        () => {
          state.selected = EnumCompanyType.buyer;
        }
      "
    >
      Покупки у компании
    </button>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { IFilterOrders } from '@/UI/interfaces/interfaces';
import { EnumCompanyType } from '@pksep/zod-shared';

const props = withDefaults(defineProps<IFilterOrders>(), {
  type: () => [EnumCompanyType.provider, EnumCompanyType.buyer]
});

const state = reactive({
  selected: props.type[0]
});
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
