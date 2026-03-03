<template>
  <div class="categories-filters">
    <div
      v-for="(option, idx) in state.options"
      :key="idx"
      class="categories-filters__category"
      :class="getActiveClass(option.key)"
      @click="unmountsChoose(option.key)"
    >
      {{ option.value }}
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ICategoriesFiltersEmit,
  ICategoriesFiltersProps,
  TChooseActionEntityTypes
} from '@/components/Actions/interfaces/interfaces';
import { IOption } from '@/components/interface';
import { ActionEntityTypes } from '@pksep/zod-shared';
import {
  ComponentInternalInstance,
  computed,
  ComputedRef,
  getCurrentInstance,
  reactive
} from 'vue';

defineOptions({
  name: 'CategoriesFilters'
});

const emit = defineEmits<ICategoriesFiltersEmit>();

const props = withDefaults(defineProps<ICategoriesFiltersProps>(), {
  dataTestid: 'CategoriesFilters',
  i18nName: 'entityNames',
  defaultValue: 'all',
  includeCategory: [
    ActionEntityTypes.product,
    ActionEntityTypes.cbed,
    ActionEntityTypes.rack,
    ActionEntityTypes.shcomplit,
    ActionEntityTypes.detal,
    ActionEntityTypes.equipment,
    ActionEntityTypes.provider,
    ActionEntityTypes.document,
    ActionEntityTypes.material,
    ActionEntityTypes.instrument,
    ActionEntityTypes.shipment,
    ActionEntityTypes.tech_process,
    ActionEntityTypes.buyer,
    ActionEntityTypes.inventary,
    ActionEntityTypes.metaloworking,
    ActionEntityTypes.ass,
    ActionEntityTypes.assembly_kit,
    ActionEntityTypes.stock_order,
    ActionEntityTypes.stock_order_item,
    ActionEntityTypes.operation,
    ActionEntityTypes.mark,
    ActionEntityTypes.user,
    ActionEntityTypes.role,
    ActionEntityTypes.issue,
    ActionEntityTypes.movement_object,
    ActionEntityTypes.waybill,
    ActionEntityTypes.deliveries,
    ActionEntityTypes.production_task,
    ActionEntityTypes.type_operation
  ]
});

const state = reactive<{
  instance: ComponentInternalInstance;
  options: ComputedRef<IOption<TChooseActionEntityTypes>[]>;
}>({
  instance: getCurrentInstance(),
  options: computed(() => {
    const result: IOption<TChooseActionEntityTypes>[] = [];

    if (!props.i18nName.startsWith('archiveTable')) {
      result.push({
        key: 'all',
        value: $tt(`${props.i18nName}.all`)
      });
    }
    for (const key of props.includeCategory) {
      const i18nValue = $tt(props.i18nName, key);

      if (i18nValue === key || !props.includeCategory.includes(key)) continue;

      result.push({
        key: ActionEntityTypes[key],
        value: $tt(props.i18nName, key)
      });
    }

    return result;
  })
});

const model = defineModel<TChooseActionEntityTypes>({
  default: 'all'
});

const $tt = state.instance.appContext.config.globalProperties.$tt;

const unmountsChoose = (value: TChooseActionEntityTypes): void => {
  model.value = value;
  emit('unmount-choose', value);
};

const getActiveClass = (
  idx: TChooseActionEntityTypes
): Record<string, boolean> => {
  return {
    'categories-filters__category_active': idx === model.value
  };
};
</script>

<style scoped>
.categories-filters {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;

  border-radius: 5px;

  background-color: var(--white);
  overflow: auto;
  --scrollbar-thumb-color-base: rgba(0, 0, 0, 0);
}

.categories-filters:hover {
  --scrollbar-thumb-color-base: inherit;
}
.categories-filters__category {
  padding: 8px 10px;

  width: 100%;
  border-radius: 5px;

  transition: all 0.2s ease;
  cursor: pointer;

  color: #181818;
  font-size: 14px;
}

.categories-filters__category:hover,
.categories-filters__category.categories-filters__category_active {
  background-color: var(--primary-hover-light-color);
}

.categories-filters__category:active {
  background-color: var(--primary-pressed-light-color);
}
</style>
