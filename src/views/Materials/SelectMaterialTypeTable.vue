<template>
  <div :class="`base-pagination-table ${type}`" :data-testid>
    <div
      class="base-pagination-table__wrapper"
      :data-testid="`${dataTestid}-Wrapper`"
    >
      <div
        class="table-yui-kit__border"
        :data-testid="`${dataTestid}-Wrapper-Border`"
      >
        <table
          class="table-yui-kit"
          :data-testid="`${dataTestid}-Wrapper-Border-Table`"
        >
          <thead
            class="table-yui-kit__thead"
            :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead`"
          >
            <tr
              class="table-yui-kit__tr"
              :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-Tr`"
            >
              <th
                class="table-yui-kit__th colored"
                :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-Tr-Th`"
              >
                {{ title }}
              </th>
            </tr>

            <tr
              class="table-yui-kit__tr"
              :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-TrSearch`"
            >
              <td
                class="table-yui-kit__td table-yui-kit__td-search"
                :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-TrSearch-Td`"
              >
                <YSearch
                  v-model="state.searchString"
                  placeholder="Поиск по наименованию"
                  show-history
                  :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-TrSearch-Td-Search`"
                />
              </td>
            </tr>
          </thead>

          <tbody
            ref="scroll"
            class="table-yui-kit__tbody"
            :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody`"
            @scroll="e => nextTick(() => callPagination(e))"
          >
            <tr
              v-for="mat in items"
              :key="mat.id"
              :class="['table-yui-kit__tr', { active: isActiveId === mat.id }]"
              :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-Tr-${mat.id}`"
              @click="() => handleClick(mat)"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-Tr-Td`"
              >
                {{ mat.name }}
                <AlertTriangle
                  v-if="mat?.attention"
                  :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-Tr-Td`"
                  :text="mat?.description"
                />
              </td>
            </tr>

            <tr
              class="table-yui-kit__empty"
              :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-TrEmpty`"
            ></tr>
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
  computed
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import { ISelectFromTableProps } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { useMaterialStore } from '@/stores/material';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const props = withDefaults(defineProps<ISelectFromTableProps>(), {
  title: '',
  subTypeId: 0,
  typeId: 0,
  type: PaginationTableTypes.type,
  defaultSelected: null,
  dataTestid: 'SelectMaterialTypeTable'
});

const emit = defineEmits(['change']);
const materialStore = useMaterialStore();
const items = computed(() =>
  props.defaultSelected
    ? [props.defaultSelected]
    : props.type === PaginationTableTypes.type
      ? state.allTypeMaterials
      : state.allSubTypeMaterial
);
const count = computed(() =>
  props.defaultSelected
    ? 1
    : props.type === PaginationTableTypes.type
      ? state.getMaterialTypesCount
      : state.getSubtypeMaterialsCount
);
const isActiveId = computed(() =>
  props.type === PaginationTableTypes.type ? state.typeId : state.subTypeId
);
const { type, title } = toRefs(props);
const scroll = ref<HTMLElement | null>(null);
const state = reactive({
  page: 0,
  searchString: '',
  isTableScrolling: false,
  typeId: computed(() => props.rootParentId),
  subTypeId: computed(() => props.parentId),
  defaultSelected: computed(() => props.defaultSelected),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  )
});

watch(
  () => state.typeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => state.subTypeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => state.searchString,
  async () => {
    state.page = 0;
    await updateData();
  }
);

const handleClick = async entity => {
  if (props.type === PaginationTableTypes.subtype) {
    entity.type = state.allTypeMaterials.find(
      t => t.id === entity.typeMaterials?.[0]?.id
    );
  }

  emit('change', entity);
};

const clearPaginationData = () => {
  state.page = 0;
};

const updateData = async () => {
  const params = {
    page: state.page,
    instans: 0,
    searchString: state.searchString,
    subTypeId: state.subTypeId,
    typeId: state.typeId
  };

  if (type.value === PaginationTableTypes.type) {
    await materialStore.fetchAllTypeMaterialPagination(params);
  } else if (type.value === PaginationTableTypes.subtype) {
    await materialStore.fetchAllSubtypeMaterialPagination(params);
  }
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const callPagination = (event: Event): void => {
  if (scroll.value.scrollTop > 0) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: count.value,
      itemsLength: items.value.length,
      state: state,
      scrollElement: `.${type.value}`
    });
  }
};

onMounted(async () => {
  await updateData();
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  border-radius: 10px;
  align-content: start;
  overflow: hidden;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  width: 100%;
  z-index: 1;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid var(--border-color);
  }
}

.pagination-tables__table__wrapper {
  padding: 12px;
}

.pagination-tables__table {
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

table.table-yui-kit > tbody {
  margin-bottom: 10px;
}

table.table-yui-kit > tbody > tr.table-yui-kit__tr {
  cursor: pointer;
}

div.table-yui-kit__border {
  overflow: hidden;
  box-sizing: content-box;
}

th.table-yui-kit__th {
  border-radius: 15px 15px 0 0 !important;
}

table.table-yui-kit tbody.table-yui-kit__tbody {
  width: calc(100% + 10px);
  height: calc(100vh - 667px);

  & tr.table-yui-kit__tr {
    width: 100%;
  }
}
</style>
