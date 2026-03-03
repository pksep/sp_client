<template>
  <div>
    <div class="table-yui-kit__border table-yui-kit-with-scroll">
      <table class="table-yui-kit">
        <thead class="table-yui-kit__thead table-file-head">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored center">
              <YCheckbox
                size="small"
                :model-value="isCheckedAll()"
                @update:model-value="checked => checkFileAll(checked)"
              />
            </th>
            <th class="table-yui-kit__th colored" width="181">ИНН</th>
            <th class="table-yui-kit__th colored" width="465">
              Наименование поставщика
            </th>
          </tr>
          <tr class="table-yui-kit__tr">
            <td class="table-yui-kit__td table-yui-kit__td-search" colspan="3">
              <YSearch
                v-model="state.searchData"
                placeholder="Поиск по ИНН и наименованию"
                show-history
                @enter="keySearch"
              />
            </td>
          </tr>
        </thead>

        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
          @scroll="e => nextTick(() => callPagination(e))"
        >
          <tr
            v-for="provider in filteredProviders"
            :key="provider.id"
            :class="['table-yui-kit__tr', { active: isChecked(provider.id) }]"
            @click="checkProvider(provider, !isChecked(provider.id))"
          >
            <td class="table-yui-kit__td center" width="52" @click.stop>
              <YCheckbox
                size="small"
                :model-value="isChecked(provider.id)"
                @update:model-value="
                  checked => checkProvider(provider, checked)
                "
              />
            </td>
            <td class="table-yui-kit__td" width="181">
              {{ provider.inn }}
            </td>
            <td class="table-yui-kit__td" width="465">
              {{ provider.name }}
            </td>
          </tr>
          <tr class="table-yui-kit__empty"></tr>
        </tbody>
      </table>
    </div>

    <YButton
      class="add_button"
      size="small"
      :disabled="!state.checkedProviders.length"
      @click="setSelected"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить
    </YButton>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { useCompanyStore } from '@/stores/company';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { ITableProviderProps } from '@/components/BaseProvider/interfaces/interfaces';
import { EnumCompanyType, ModelProviders } from '@pksep/zod-shared';

const companyStore = useCompanyStore();

const emit = defineEmits(['select']);
const props = withDefaults(defineProps<ITableProviderProps>(), {
  materialProviders: () => [],
  selectedProviders: () => []
});

const state = reactive({
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  materialProvidersFromProps: [],
  allProvider: computed(() => companyStore.allCompanies),
  allProviderCount: computed(() => companyStore.allCompaniesCount),
  checkedProviders: [],
  selectedProviders: []
});

const filteredProviders = computed(() =>
  state.allProvider.filter(
    p => !state.selectedProviders.some(s => s.id === p.id)
  )
);

const isChecked = (id: number) => state.checkedProviders.some(p => p.id === id);

const checkProvider = (provider: ModelProviders, checked: boolean) => {
  if (checked) {
    state.checkedProviders = [...state.checkedProviders, provider];
  } else {
    state.checkedProviders = [
      ...state.checkedProviders.filter(p => p.id !== provider.id)
    ];
  }
};

const isCheckedAll = () => {
  return (
    state.checkedProviders.length === filteredProviders.value.length &&
    filteredProviders.value.length > 0
  );
};

const checkFileAll = (checked: boolean) => {
  if (checked) {
    state.checkedProviders = [...filteredProviders.value];
  } else {
    state.checkedProviders = [];
  }
};

const setSelected = () => {
  state.selectedProviders = [
    ...state.selectedProviders,
    ...state.checkedProviders
  ];
  emit('select', state.selectedProviders);
  state.checkedProviders = [];
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  state.materialProvidersFromProps = [];
  await updateData();
};

const updateData = async () => {
  // const materialProvidersIds = state.materialProvidersFromProps.map(
  //   currentProvider => currentProvider.id
  // );
  await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    filterByTypes: [EnumCompanyType.provider]
    // materialProvidersIds: JSON.stringify(materialProvidersIds)
  });
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allProviderCount,
    itemsLength: state.allProvider.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};

watch(
  () => props.materialProviders,
  async newValue => {
    state.materialProvidersFromProps = newValue;
    state.loader = true;
    state.currentPage = 0;
    state.searchString = '';
    await updateData();
    state.loader = false;
  }
);

watch([() => state.isSortedByAttention, () => state.isSortedByDate], () => {
  keySearch('');
});

watch(
  () => props.selectedProviders,
  () => {
    state.selectedProviders = props.selectedProviders;
  }
);

onMounted(async () => {
  state.selectedProviders = props.selectedProviders;
  state.loader = true;
  await updateData();
  state.loader = false;
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.table-yui-kit__border {
  overflow: visible;
  border: none;
}

table.table-yui-kit {
  border-radius: 15px;
  border: 1px solid #d3d3d3;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;

  & tr.table-yui-kit__tr {
    cursor: default;
  }
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
  &.active,
  &:hover {
    background-color: var(--primary-hover-light-color);
  }
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 10px 8px;
  height: 100%;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 698px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

.add_button {
  margin-top: 10px;
  margin-left: auto;
}
</style>
