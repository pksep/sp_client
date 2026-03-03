<template>
  <YSelectList
    class="parent-filter"
    :data-testid="`${props.dataTestid}`"
    :is-opened="state.isParentFilterOpened || props.isPrint"
    @change="val => (state.isParentFilterOpened = val)"
  >
    <template #header>
      <YButton
        size="little"
        type="primary"
        :data-testid="`${props.dataTestid}-Button-Choose`"
        @click.stop="handleBaseProduct"
      >
        {{ $tt('parentFilter.buttons.chooseObject') }}
      </YButton>
      <YButton
        size="little"
        type="outline"
        :data-testid="`${props.dataTestid}-Button-Clear`"
        :disabled="state.items?.length === 0"
        @click.stop="removeAllItems"
      >
        {{ $tt('parentFilter.buttons.clear') }}
      </YButton>
      <YIcon
        v-if="state.isParentFilterOpened"
        class="parent-filter__close-icon"
        name="chevron-up"
        :data-testid="`${props.dataTestid}-ArrowUp`"
      />
      <YIcon
        v-if="!state.isParentFilterOpened"
        class="parent-filter__close-icon"
        name="chevron-down"
        :data-testid="`${props.dataTestid}-ArrowDown`"
      />

      <Teleport to="body">
        <ModalBaseProduct
          :data-testid="`${props.dataTestid}Modal`"
          :is-show-detal="props.isShowDetal"
          :list="state.items"
          :open="state.openBaseProduct"
          :select-is-many="props.multiple"
          @close="state.openBaseProduct = false"
          @unmount="unmountBaseProduct"
        />
      </Teleport>
    </template>
    <template #options>
      <hr class="parent-filter__hr" />
      <ParentFilterTable
        v-if="state.items?.length"
        :items="state.items"
        :multiple="props.multiple"
        @unmount-remove="deleteItem"
      />
      <span
        v-else
        class="parent-filter__description"
        :data-testid="`${props.dataTestid}-Empty`"
      >
        <span class="red">*</span>{{ $tt('parentFilter.description') }}
      </span>
    </template>
  </YSelectList>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type {
  IParentFilterType,
  IParentFilterEmits,
  EntriesEntityType,
  IParentItems
} from './interfaces/parent-filter';

import ParentFilterTable from './ParentFilterTable.vue';
import ModalBaseProduct from '@/components/BaseProduct/ModalBaseProductNew.vue';

const props = withDefaults(defineProps<IParentFilterType>(), {
  dataTestid: 'ParentFilter',
  isShowDetal: true,
  multiple: false
});

const emits = defineEmits<IParentFilterEmits>();

const state = reactive({
  openBaseProduct: false,
  isParentFilterOpened: false,
  items: []
});

const handleBaseProduct = (): void => {
  state.openBaseProduct = true;
};

const removeAllItems = (): void => {
  state.items = [];
  if (!props.multiple) {
    emits('unmount-select', null);
  } else {
    emits('unmount-select', state.items);
  }
};

const unmountBaseProduct = (
  items: EntriesEntityType[] | IParentItems[]
): void => {
  state.items = items;
  if (!props.multiple) {
    emits('unmount-select', items[0] as IParentItems);
  } else {
    emits('unmount-select', items as IParentItems[]);
  }
};

const deleteItem = (items: EntriesEntityType[] | IParentItems[]): void => {
  state.items = items;
  if (!props.multiple) {
    emits('unmount-select', items[0] as IParentItems);
  } else {
    emits('unmount-select', items as IParentItems[]);
  }
};
</script>

<style scoped>
.parent-filter {
  --width: inital;

  &:deep(.select-list-yui-kit__current) {
    gap: 10px;
    justify-content: start;
    padding: 6px 5px;

    &.active-yui-kit {
      border-bottom-left-radius: 0;
      border-bottom-right-radius: 0;

      border-bottom: 0;
    }

    & .parent-filter__close-icon {
      margin-left: auto;
      font-size: 16px;
    }
  }
}

.parent-filter :deep(.select-list-yui-kit__list) {
  border-top: 0;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  margin-top: -1px;
  padding: 5px;
}

.parent-filter__description {
  font-size: 12px;
  cursor: pointer;

  & .red {
    color: var(--error-color);
  }
}

.parent-filter__hr {
  border: 0.5px solid var(--button-neutral-color);
  margin: 0;
  margin-top: 2px;
  margin-bottom: 7px;
  height: 1px;
  width: calc(inherit - 2px);
}
</style>
