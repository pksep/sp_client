<template>
  <div
    ref="scroll"
    :class="`material-tables__table ${type}`"
    @scroll="e => nextTick(() => callPagination(e))"
  >
    <div class="material-tables__table__wrapper">
      <div class="table-yui-kit__border">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored">
                {{ title }}
              </th>
            </tr>
            <tr class="table-yui-kit__tr">
              <td class="table-yui-kit__td table-yui-kit__td-search">
                <YSearch
                  placeholder="Поиск по наименованиям"
                  show-history
                  @enter="keySearch"
                />
              </td>
            </tr>
          </thead>
          <MiniLoader v-if="state.loader" />
          <tbody v-else>
            <tr
              v-for="mat in items"
              :key="mat.id"
              :class="[
                'table-yui-kit__tr',
                { active: isActiveRow(mat).value },
                { passive: isPassiveRow(mat).value }
              ]"
              @click="() => handleClick(mat, type)"
            >
              <td class="table-yui-kit__td">
                {{ mat.name }}
                <AlertTriangle v-if="mat?.attention" :text="mat?.description" />
              </td>
            </tr>
            <tr class="table-yui-kit__empty"></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import {
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
  nextTick,
  computed,
  ComputedRef
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import { ITableMaterialProps } from '@/components/Materials/interfaces/interfaces';
import { MaterialEntitiesTypes } from '@/components/Materials/enums/enums';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const emit = defineEmits(['unmountClearItems', 'paginationFunction', 'change']);

const props = withDefaults(defineProps<ITableMaterialProps>(), {
  items: () => [],
  title: '',
  count: 0,
  subtypeMaterialId: null,
  typeMaterialId: null,
  materialId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0
});

const state = reactive({
  isActive: false,
  loader: false,
  page: 0,
  searchString: '',
  isTableScrolling: false
});

const scroll = ref<HTMLElement | null>(null);

const {
  items,
  type,
  title,
  count,
  instans,
  subtypeMaterialId,
  typeMaterialId,
  materialId
} = toRefs(props);

const isActiveRow = (mat: any): ComputedRef<boolean> => {
  return computed(() => {
    if (
      type.value === MaterialEntitiesTypes.materialType &&
      !subtypeMaterialId.value
    ) {
      return mat.id === typeMaterialId.value;
    }

    if (
      type.value === MaterialEntitiesTypes.materialSubType &&
      !materialId.value
    ) {
      return mat.id === subtypeMaterialId.value;
    }

    if (type.value === MaterialEntitiesTypes.material) {
      return mat.id === materialId.value;
    }

    return false;
  });
};

const isPassiveRow = (mat: any) => {
  return computed(() => {
    if (
      type.value === MaterialEntitiesTypes.materialType &&
      subtypeMaterialId.value
    ) {
      return mat.id === typeMaterialId.value;
    }

    if (
      type.value === MaterialEntitiesTypes.materialSubType &&
      materialId.value
    ) {
      return mat.id === subtypeMaterialId.value;
    }

    return false;
  });
};

watch(instans, async (newValue, oldValue) => {
  if (newValue !== oldValue) {
    clearPaginationData();
    await updateData();
  }
});

watch(typeMaterialId, async (newValue, oldValue) => {
  if (
    newValue !== oldValue &&
    type.value !== MaterialEntitiesTypes.materialType
  ) {
    clearPaginationData();
    await updateData();
  }
});

watch(subtypeMaterialId, async (newValue, oldValue) => {
  if (newValue !== oldValue && type.value === MaterialEntitiesTypes.material) {
    clearPaginationData();
    await updateData();
  }
});

const handleClick = async (entity, type) => {
  emit('change', {
    id: entity.id,
    type,
    active: isActiveRow(entity).value
  });
};

const scrollTop = (): void => {
  if (!scroll.value) return;
  scroll.value.scrollTop = 0;
};

const clearFilters = async () => {
  state.loader = true;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  emit('unmountClearItems');
  scrollTop();
  state.searchString = '';
  state.page = 0;
};

const keySearch = async key => {
  clearPaginationData();
  state.searchString = String(key);
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  await emit('paginationFunction', {
    page: state.page,
    instans: instans.value,
    searchString: state.searchString,
    subtypeMaterialId: props.subtypeMaterialId,
    typeMaterialId: props.typeMaterialId
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};

const callPagination = async event => {
  if (scroll.value.scrollTop > 0) {
    state.loader = true;
    await handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: count.value,
      itemsLength: items.value.length,
      state: state,
      scrollElement: `.${type.value}`
    });

    state.loader = false;
  }
};

onMounted(async () => {
  emit('unmountClearItems');
  await updateData();
});

defineExpose({
  clearFilters
});
</script>
<style scoped>
div.table-yui-kit__border {
  width: 26.9vw;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid var(--border-color);
  }
}

.table-yui-kit {
  font-size: 14px;
  margin-top: 0;
  border: none;
  height: 45vh;
  table-layout: fixed;

  & td {
    text-align: left;
  }
}

.material-tables__table__wrapper {
  padding: 12px;
}

.material-tables__table {
  width: 28.3vw;
  border-radius: 10px;
  background: white;
  overflow-y: auto;
  height: 58vh;
}

table.table-yui-kit th.table-yui-kit__th {
  height: 66px;
  color: #1d2433;
  font-size: 14px;
}

table.table-yui-kit > tbody > tr.table-yui-kit__tr {
  cursor: pointer;
}
</style>
