<template>
  <div
    :class="`base-pagination-table ${type}`"
    :data-testid="`${props.dataTestid}-Wrapper`"
  >
    <MiniLoader
      v-if="state.loader"
      :data-testid="`${props.dataTestid}-Loader`"
    />
    <YTableNew
      ref="table"
      class="base-pagination-table__table table-yui-kit"
      is-show-vertical-scroll
      :data-testid="props.dataTestid"
      @unmount-scroll="callPagination"
    >
      <template #head>
        <YHeadTableRowNew
          class="table-yui-kit__tr base-pagination-table__head-row"
          :data-testid="`${props.dataTestid}-Thead`"
        >
          <YTableTh
            class="table-yui-kit__th base-pagination-table__th"
            :data-testid="`${props.dataTestid}-Thead-Title`"
            >{{ title }}</YTableTh
          >
        </YHeadTableRowNew>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          placeholder="Поиск по наименованию"
          show-history
          :data-testid="`${props.dataTestid}-SearchInput`"
          @choosed="handleSearch"
          @enter="handleSearch"
          @input="scrollToTop"
        />
      </template>

      <template #body>
        <YTableRowNew
          v-for="mat in items"
          :key="mat.id"
          class="base-pagination-table__row"
          :class="['table-yui-kit__tr', { passive: isPassiveRow(mat).value }]"
          :data-testid="`${props.dataTestid}-Tbody-TableRow`"
          :type="isActiveRow(mat).value && 'selected'"
          @click="() => handleClick(mat, type)"
          @dblclick="dbHandle(mat?.id)"
        >
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Title`"
          >
            {{ mat.name }}
            <AlertTriangle v-if="mat?.attention" :text="mat?.description" />
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
  </div>
</template>
<script setup lang="ts">
import {
  onMounted,
  reactive,
  toRefs,
  watch,
  computed,
  useTemplateRef,
  ComputedRef
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import AlertTriangle from './AlertTriangle.vue';

const emit = defineEmits([
  'unmountClearItems',
  'paginationFunction',
  'change',
  'dbchange'
]);

const props = withDefaults(defineProps<IPaginationTableProps>(), {
  items: () => [],
  title: '',
  count: 0,
  subTypeId: null,
  typeId: null,
  itemId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0,
  dataTestid: 'PaginationTable'
});

const state = reactive({
  isActive: false,
  loader: false,
  page: 0,
  searchString: '',
  isTableScrolling: false
});

const table = useTemplateRef('table');
const { items, type, title, count, instans, subTypeId, typeId, itemId } =
  toRefs(props);

const isActiveRow = (mat: any): ComputedRef<boolean> => {
  return computed(() => {
    if (type.value === PaginationTableTypes.type && !subTypeId.value) {
      return mat.id === typeId.value;
    }

    if (type.value === PaginationTableTypes.subtype && !itemId.value) {
      return mat.id === subTypeId.value;
    }

    if (type.value === PaginationTableTypes.item) {
      return mat.id === itemId.value;
    }

    return false;
  });
};

const isPassiveRow = (mat: any): ComputedRef<boolean> => {
  return computed(() => {
    if (type.value === PaginationTableTypes.type && subTypeId.value) {
      return mat.id === typeId.value;
    }

    if (type.value === PaginationTableTypes.subtype && itemId.value) {
      return mat.id === subTypeId.value;
    }

    return false;
  });
};

const handleClick = async (entity, type): Promise<void> => {
  emit('change', {
    id: itemId.value !== entity.id ? entity.id : null,
    type,
    active: isActiveRow(entity).value
  });
};

const dbHandle = (id: number): void => {
  emit('dbchange', id);
};

const clearSelectedTypes = (): void => {
  emit('change', {
    id: null,
    type: PaginationTableTypes.type,
    active: true
  });
};

const scrollToTop = (): void => {
  if (table.value) {
    (table.value as unknown as { scrollToTop: () => void })?.scrollToTop();
  }
};

const clearFilters = async (): Promise<void> => {
  scrollToTop();
  state.loader = true;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = (): void => {
  emit('unmountClearItems');
  state.page = 0;
};

const updateData = async (): Promise<void> => {
  state.loader = true;
  emit('paginationFunction', {
    page: state.page,
    instans: instans.value,
    searchString: state.searchString,
    subTypeId: props.subTypeId,
    typeId: props.typeId
  });
  state.loader = false;
};

const paginationFetch = async (): Promise<void> => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};

const callPagination = (event: Event): void => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: count.value,
    itemsLength: items.value.length,
    state: state,
    scrollElement: `.${type.value}`
  });

  state.loader = false;
};

const handleSearch = async (str: string): Promise<void> => {
  state.searchString = str;
  state.page = 0;
  await updateData();
};

onMounted(async () => {
  emit('unmountClearItems');
  await updateData();
});

watch(
  () => props.instans,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      clearSelectedTypes();
      await updateData();
    }
  }
);

watch(
  () => props.typeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && type.value !== PaginationTableTypes.type) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => props.subTypeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && type.value === PaginationTableTypes.item) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => props.filterParams,
  async () => {
    clearPaginationData();
    clearSelectedTypes();
    await updateData();
  },
  { deep: true }
);

defineExpose({
  clearFilters
});
</script>
<style scoped>
.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  border-radius: 10px;
  align-content: start;
  color: #1d2433;

  --th-vertical-padding: 19px;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  width: 100%;
  z-index: 1;
}

.base-pagination-table__table {
  height: var(--base-pagination-table-height);
  max-height: var(--base-pagination-table-max-height);
}
.base-pagination-table__row {
  transition: all 0.2s ease;
  cursor: pointer;
}

.base-pagination-table__row:hover,
.base-pagination-table__row.active {
  background-color: var(--primary-hover-light-color);
}

.base-pagination-table__row.passive {
  background-color: var(--button-neutral-color);
}
</style>
