<template>
  <div
    class="order-filter"
    :class="filterClass"
    :data-testid="`${props.dataTestid}-OrderFilter`"
  >
    <div
      class="order-filter__header"
      :data-testid="`${props.dataTestid}-Header`"
      @click="handleClick"
    >
      <YIcon
        class="order-filter__icon"
        name="filter"
        :height="24"
        :width="24"
      />

      <div
        class="order-filter__label"
        :data-testid="`${props.dataTestid}-Label`"
      >
        {{ $t('orderFilter.title') }}
      </div>

      <YIcon
        class="order-filter__icon order-filter__arrow"
        name="chevronDown"
        :height="16"
        :width="16"
      />
    </div>

    <div
      v-show="state.isOpen"
      class="order-filter__delimitr"
      :data-testid="`${props.dataTestid}-Delimiter`"
    ></div>

    <OrderFilterSettings
      v-show="state.isOpen"
      v-model="state.typeEnity"
      class="order-filter__settings"
      data-testid="OrderFilterSettings"
      :access-type-entity
      :is-show-vertical-scroll
      :is-single
      :selected-ids
      :subtype-entity
      @unmount-select="unmountSelect"
    />
  </div>
</template>

<script setup lang="ts">
import {
  IOrderFilterEmit,
  IOrderFilterProps
} from '@/UI/OrderFilter/interface';
import OrderFilterSettings from '@/UI/OrderFilter/OrderFilterSettings.vue';
import { OrderTypeEnum } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'OrderFilter'
});

const props = withDefaults(defineProps<IOrderFilterProps>(), {
  isShowVerticalScroll: true,
  accessTypeEntity: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad]
});
const emit = defineEmits<IOrderFilterEmit>();

const filterClass = computed(() => [
  {
    'order-filter_open': state.isOpen
  }
]);

const state = reactive<{
  isOpen: boolean;
  typeEnity: OrderTypeEnum;
}>({
  isOpen: false,
  typeEnity: props.typeEntity || OrderTypeEnum.buyer
});

const unmountSelect = (ids: number[]): void => {
  emit('unmount-select', ids);
};

const handleClick = (): void => {
  state.isOpen = !state.isOpen;
  emit('unmount-open', state.isOpen);
};

watch(
  () => state.typeEnity,
  newValue => {
    emit('unmount-type', newValue);
  }
);
</script>

<style scoped>
.order-filter {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-self: flex-start;

  padding: 10px 0;

  background-color: var(--white);

  border-radius: 10px;
  border: 1px solid var(--border-color);

  transition: all 0.2s ease;
}

.order-filter:hover,
.order-filter_open {
  border: 1px solid var(--border-primary-color);
}

.order-filter__header {
  padding: 0 10px;
  width: 100%;
  display: flex;
  gap: 5px;
  align-items: center;

  color: var(--text-neutral-color);

  cursor: pointer;

  transition: all 0.4s ease;

  user-select: none;

  font-size: 14px;
}
.order-filter_open .order-filter__header {
  color: var(--primary-color);
}

.order-filter__label {
  flex-grow: 1;
  height: 100%;
  display: flex;
  align-items: center;
}

.order-filter__arrow {
  color: var(--text-neutral-color);
  stroke-width: 1.5px;
}

.order-filter_open .order-filter__arrow {
  transform: rotateX(180deg);
}

.order-filter__delimitr {
  margin: 0 10px;
  height: 1px;
  background-color: var(--border-color);
}

.order-filter__settings {
  padding: 0 10px 0 10px;
}

.order-filter__settings:has(> .scroll-wrapper .scroll-wrapper__track_vertical) {
  padding: 0 1px 0 10px;
}

:deep(.order-filter__arrow g) {
  width: 8px;
  height: 4px;
}
</style>
