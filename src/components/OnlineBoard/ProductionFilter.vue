<template>
  <div class="production-filter" :class="filterClass">
    <div class="production-filter__header" @click="handleClick">
      <YIcon
        class="production-filter__icon"
        name="filter"
        :height="24"
        :width="24"
      />

      <div class="production-filter__label">Фильтр по ПЗ</div>

      <YIcon
        class="production-filter__icon production-filter__arrow"
        name="chevronDown"
        :height="16"
        :width="16"
      />
    </div>

    <div v-show="state.isOpen" class="production-filter__delimitr"></div>

    <div v-show="state.isOpen" class="production-filter__content">
      <div class="buttons">
        <YButton size="small" @click="state.productionTaskModal = true"
          >Выбрать</YButton
        >
        <YButton
          size="small"
          type="outline"
          :disabled="!state.selectProductionTasks?.length"
          @click="selectProductionTask()"
          >Сбросить</YButton
        >
      </div>
      <SmalProductionTable
        v-if="state.selectProductionTasks?.length"
        style="margin-top: 7px"
        :items="state.selectProductionTasks"
        @unmount-remove="handleRemoveTask"
      />
      <p v-else>
        <span>*</span>Ничего не выбрано. Нажмите «Выбрать», чтобы добавить.
      </p>
    </div>
  </div>

  <ModalProductionTask
    :open="state.productionTaskModal"
    @select="selectProductionTask"
    @unmount-close="state.productionTaskModal = false"
  />
</template>

<script setup lang="ts">
import {
  IOrderFilterEmit,
  IOrderFilterProps
} from '@/UI/OrderFilter/interface';
import { ModelProductionTask, OrderTypeEnum } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';
import ModalProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask.vue';
import SmalProductionTable from '@/views/Production/ProductionTask/SmalProductionTable.vue';

defineOptions({
  name: 'ProductionFilter'
});

const props = withDefaults(defineProps<IOrderFilterProps>(), {
  isShowVerticalScroll: true,
  accessTypeEntity: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad]
});
const emit = defineEmits<IOrderFilterEmit>();

const filterClass = computed(() => [
  {
    'production-filter_open': state.isOpen
  }
]);

const state = reactive({
  isOpen: false,
  typeEnity: props.typeEntity || OrderTypeEnum.buyer,
  productionTaskModal: false,
  selectProductionTasks: []
});

const selectProductionTask = (productionTask?: ModelProductionTask): void => {
  state.selectProductionTasks = productionTask ? [productionTask] : [];
  state.productionTaskModal = false;
  state.isOpen = false;
  emit('unmount-select', productionTask ? [productionTask.id] : []);
};

const handleRemoveTask = (): void => {
  state.selectProductionTasks = [];
  emit('unmount-select', state.selectProductionTasks);
};

const handleClick = (): void => {
  state.isOpen = !state.isOpen;
};

watch(
  () => state.typeEnity,
  newValue => {
    emit('unmount-type', newValue);
  }
);
</script>

<style scoped>
.production-filter {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-self: flex-start;
  z-index: 9;
  width: 410px;
  padding: 9px 0;
  background-color: var(--white);
  border-radius: 10px;
  border: 1px solid var(--border-color);
  transition: all 0.2s ease;
}

.production-filter:hover,
.production-filter_open {
  border: 1px solid var(--border-primary-color);
}

.production-filter__header {
  padding: 0 10px;
  width: 100%;
  display: flex;
  gap: 5px;
  align-items: center;
  color: var(--text-neutral-color);
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  font-size: 14px;
}
.production-filter_open .production-filter__header {
  color: var(--primary-color);
}

.production-filter__label {
  flex-grow: 1;
  height: 100%;
  display: flex;
  align-items: center;
}

.production-filter__arrow {
  color: var(--text-neutral-color);
  stroke-width: 1.5px;
}

.production-filter_open .production-filter__arrow {
  transform: rotateX(180deg);
}

.production-filter__delimitr {
  margin: 0 10px;
  height: 1px;
  background-color: var(--border-color);
}

.production-filter__settings {
  padding: 0 10px 0 10px;
}

.production-filter__settings:has(
    > .scroll-wrapper .scroll-wrapper__track_vertical
  ) {
  padding: 0 1px 0 10px;
}

.production-filter__content {
  padding-inline: 10px;
  & .buttons {
    display: flex;
    gap: 10px;
    height: 30px;
    & .small {
      padding: 6.5px 8px;
      min-height: 30px;
    }
  }

  p {
    font-size: 12px;
    color: var(--text-color);
    margin: 7px 0 0;
    & > span {
      color: var(--error-dark-color);
    }
  }
}

:deep(.production-filter__arrow g) {
  width: 8px;
  height: 4px;
}
</style>
