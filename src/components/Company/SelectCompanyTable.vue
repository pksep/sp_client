<template>
  <div>
    <div class="select_company_filters">
      <FilterType
        is="companyType"
        label="По типу:"
        placeholder="Тип:"
        @change="unmountFilterTypes"
      />
      <Filter
        class="base_company__content__filter_component"
        label="По особенностям:"
        disable-sort-by-own
        @unmount="unmountFilterParams"
      />
    </div>

    <div class="select_company_table">
      <YTable
        class="select-company-table__table"
        @unmount-scroll="callPagination"
      >
        <template #head>
          <YHeadTableRow class="select-company-table__row">
            <YTableTh class="select-company-table__th" width="52">
              <div class="table-yui-kit__wrapp">
                <YCheckbox
                  size="small"
                  :disabled="isDisabledTotalCheckbox"
                  :modelValue="isCheckedAll()"
                  @update:modelValue="checked => checkFileAll(checked)"
                />
              </div>
            </YTableTh>

            <YTableTh class="select-company-table__th" width="675">
              Наименование
            </YTableTh>

            <YTableTh class="select-company-table__th" width="300">
              Тип компании
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #search>
          <YSearch
            v-model="state.searchString"
            class="select-company-table__search"
            placeholder="Поиск по наименованию"
            show-history
            @enter="keySearch"
          />
        </template>

        <template #body>
          <YTableRow
            v-for="company in filteredCompanies"
            :key="company.id"
            class="select-company-table__row"
            @click="checkCompany(company)"
          >
            <YTableTd class="select-company-table__td">
              <div class="table-yui-kit__wrapper" @click.stop>
                <YCheckbox
                  size="small"
                  :modelValue="isChecked(company.id)"
                  @update:modelValue="checkCompany(company)"
                />
              </div>
            </YTableTd>

            <YTableTd class="select-company-table__td">
              {{ company.name }}

              <AlertTriangle
                v-if="company?.attention"
                :text="company?.description"
              />
            </YTableTd>

            <YTableTd class="select-company-table__td">
              <div class="badges">
                <YBadges
                  v-if="company.type.includes(EnumCompanyType.buyer)"
                  text="Покупатель"
                  type="green"
                  disabled
                  readonly
                />
                <YBadges
                  v-if="company.type.includes(EnumCompanyType.provider)"
                  text="Поставщик"
                  type="blue"
                  disabled
                  readonly
                />
                <YBadges
                  v-if="company.type.includes(EnumCompanyType.dealer)"
                  text="Дилер"
                  type="violet"
                  disabled
                  readonly
                />
                <YBadges
                  v-if="company.type.length === 0"
                  text="Не выбрано"
                  type="orange"
                  readonly
                />
              </div>
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>

    <YButton
      class="add_button"
      size="small"
      :disabled="!state.checkedCompanies.length"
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
import { computed, onMounted, reactive, watch } from 'vue';
import { ISelectCompanyTableProps } from '@/components/Company/interfaces/interface';
import FilterType from '@/UI/FilterType.vue';
import Filter from '@/UI/Filter.vue';
import { ModelCompany, EnumCompanyType } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const companyStore = useCompanyStore();

const emit = defineEmits(['select']);
const props = withDefaults(defineProps<ISelectCompanyTableProps>(), {
  selectedCompanies: () => []
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  loader: false,
  allCompanies: computed(() => companyStore.allCompanies),
  allCompaniesCount: computed(() => companyStore.allCompaniesCount),
  checkedCompanies: [],
  selectedCompanies: [],
  params: null
});

const isDisabledTotalCheckbox = computed(
  () => filteredCompanies.value.length === 0
);

watch(
  () => props.selectedCompanies,
  () => {
    state.selectedCompanies = props.selectedCompanies;
  }
);

const filteredCompanies = computed(() =>
  state.allCompanies.filter(
    p => !state.selectedCompanies.some(s => s.id === p.id)
  )
);
const unmountFilterParams = async (params): Promise<void> => {
  state.currentPage = 0;
  state.params = {
    ...state.params,
    ...params
  };
  companyStore.clearCompanyPagination();
  await updateData();
};

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.currentPage = 0;
  state.params = {
    ...state.params,
    filterByTypes: types
  };
  companyStore.clearCompanyPagination();
  await updateData();
};

const isChecked = (id: number) => state.checkedCompanies.some(p => p.id === id);

const checkCompany = (company: ModelCompany) => {
  if (!isChecked(company.id)) {
    state.checkedCompanies = [...state.checkedCompanies, company];
  } else {
    state.checkedCompanies = [
      ...state.checkedCompanies.filter(p => p.id !== company.id)
    ];
  }
};

const isCheckedAll = () => {
  return (
    state.checkedCompanies.length === filteredCompanies.value.length &&
    filteredCompanies.value.length > 0
  );
};

const checkFileAll = (checked: boolean) => {
  if (checked) {
    state.checkedCompanies = [...filteredCompanies.value];
  } else {
    state.checkedCompanies = [];
  }
};

const setSelected = () => {
  state.selectedCompanies = [
    ...state.selectedCompanies,
    ...state.checkedCompanies
  ];
  emit('select', state.selectedCompanies);
  state.checkedCompanies = [];
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  companyStore.clearCompanyPagination();
  await updateData();
};

const updateData = async () => {
  await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });

  state.checkedCompanies = [];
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
    itemsCount: state.allCompaniesCount,
    itemsLength: state.allCompanies.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot',
    doc: document
  });
};

onMounted(async () => {
  state.loader = true;
  state.selectedCompanies = props.selectedCompanies;
  companyStore.clearCompanyPagination();
  await updateData();
  state.loader = false;
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.select_company_filters {
  display: grid;
  gap: 15px;
}

.select_company_table {
  margin-top: 15px;
  background-color: var(--background-light-color);
  border-radius: 5px;
  padding: 12px;
}

.table-yui-kit__border {
  overflow: visible;
}

table.table-yui-kit {
  border-radius: 15px;
  background-color: var(--white);
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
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
  --width: 1030px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

.add_button {
  margin-top: 10px;
  margin-left: auto;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

table.table-yui-kit td.table-yui-kit__td div.badges > div {
  margin: 0;
}

.table-yui-kit__wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

th.select-company-table__th {
  line-height: 100%;
  height: 66px;
}
</style>
