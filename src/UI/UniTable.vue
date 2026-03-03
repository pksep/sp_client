<template>
  <div class="uni-table__wrapper" :data-testid="`${props.dataTestid}-Wrapper`">
    <YTable
      ref="tableRef"
      :class="`uni-table__table ${props.data.type}`"
      :data-testid="`${props.dataTestid}-Table`"
      @unmount-scroll="unmountScroll"
    >
      <template #head>
        <YHeadTableRow
          class="uni-table__head-row"
          :data-testid="`${props.dataTestid}-TableRow`"
        >
          <slot name="header-row" />
          <template v-for="item of props.data.header" :key="item.label">
            <YTableTh
              :class="`uni-table__th uni-table__${item.label}`"
              :data-testid="`${props.dataTestid}-TableHead-${toPascalCase(item.label)}`"
            >
              <YCheckbox
                v-if="item.label === 'checkbox'"
                v-model="allCheckedValue"
                size="small"
                :data-testid="`${props.dataTestid}-Thead-Checkbox`"
                :disabled="props.data.body.length === 0"
                @change="handleCheckAll"
              />
              <template v-else>
                {{ $tt(`${props.translationPrefix}.${item.label}`) }}
              </template>
            </YTableTh>
          </template>
        </YHeadTableRow>
      </template>
      <template #search>
        <YSearch
          v-model="state.searchString"
          class="large-table__search"
          show-history
          :placeholder="props.data.placeholder"
          @enter="unmountSearch"
        />
      </template>

      <template #body>
        <YTableRow
          v-for="(item, inx) in props.data.body"
          :key="inx"
          :class="[`uni-table__row`, item.styleClass]"
          :data-testid="`${props.dataTestid}-TableRow-${inx}`"
          @click.stop="unmountClick(item)"
          @dblclick.stop="unmountDblClick(item)"
        >
          <slot name="body-row" />

          <template v-for="entity of props.data.header" :key="entity.label">
            <YTableTd
              :class="['uni-table__td', `uni-table__${entity.label}`]"
              :data-testid="`${props.dataTestid}-TableCell-${entity.label}`"
            >
              <div
                v-if="entity.label === 'checkbox'"
                class="uni-table-checkbox__wrapper"
              >
                <YCheckbox
                  size="small"
                  :data-testid="`${props.dataTestid}-Tbody-Checkbox`"
                  :model-value="state.checked.has(item['id'])"
                  @change="() => handleSelect(item['id'] as number)"
                  @click.stop
                />
              </div>
              <template v-else>
                {{ item[entity.label] }}
              </template>
            </YTableTd>
          </template>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts" generic="T extends { styleClass?: ClassValue }">
import { reactive, watch } from 'vue';
import { toPascalCase } from '@/utils';

import type { IUniTableProps, IUniTableEmits } from './interfaces/uni-table.ts';
import { ClassValue } from '@/utils/types/types';
import { computed } from 'vue';

const props = withDefaults(defineProps<IUniTableProps<T>>(), {
  dataTestid: `UniTable`
});

const emits = defineEmits<IUniTableEmits<T>>();

const state = reactive<{ searchString: string; checked: Set<number> }>({
  searchString: '',
  checked: new Set()
});

const allCheckedValue = computed(
  () =>
    state.checked.size === props.data.body.length && props.data.body.length > 0
);

watch(
  () => props.data.searchString,
  () => {
    state.searchString = props.data.searchString;
  }
);

const unmountClick = (item: T): void => {
  const hasCheckbox = !!props.data.header.find(
    item => item.label === 'checkbox'
  );
  if (hasCheckbox) {
    handleSelect(item['id']);
    return;
  }
  emits('unmount-click', item);
};

const unmountDblClick = (item: T): void => {
  emits('unmount-dbl-click', item);
};

const unmountScroll = (event: Event): void => {
  emits('unmount-scroll', event);
};

const unmountSearch = (str: string): void => {
  emits('unmount-search', str);
};

const unmountSelect = (): void => {
  emits('unmount-select', state.checked);
};

const handleCheckAll = (isSelected: boolean | null): void => {
  if (isSelected === null) return;
  if (isSelected) {
    props.data.body.forEach(item => state.checked.add(item['id']));
  } else state.checked.clear();
  unmountSelect();
};

const handleSelect = (id: number): void => {
  if (state.checked.has(id)) {
    state.checked.delete(id);
  } else {
    state.checked.add(id);
  }
  unmountSelect();
};
</script>

<style scoped>
.uni-table__wrapper {
  color: var(--text-black);
  background-color: var(--white);
}

.uni-table__checkbox {
  width: 52px;
}

.uni-table-checkbox__wrapper {
  display: grid;
  place-items: center;
}
</style>
