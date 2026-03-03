<template>
  <div
    class="scroll-table"
    data-testid="TableProvider-ScrollTable-Container"
    @scroll="callPagination"
  >
    <QuickFilter
      v-if="props.attention"
      data-testid="TableProvider-QuickFilter-Component"
      :hide_filter_responsibil="props.hide_filter_responsibil"
      @attention="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
        }
      "
      @date_first="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
        }
      "
      @my_object="emit('sortToMyObject')"
    />

    <table
      class="provider_table"
      data-testid="TableProvider-ProviderTable-Component"
    >
      <thead data-testid="TableProvider-Thead-Component">
        <tr data-testid="TableProvider-TheadFirstRow-Component">
          <th data-testid="TableProvider-TheadFirstColumn-Component">ИНН</th>
          <th
            data-testid="TableProvider-TheadSecondColumn-Component"
            style="width: 440px"
          >
            Наименование поставщика
          </th>
        </tr>
        <tr data-testid="TableProvider-TheadSecondRow-Component">
          <td
            colspan="2"
            data-testid="TableProvider-TheadSearchInput-Component"
          >
            <Search
              :placeholder="`Поиск по наименованиям и ИНН`"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </thead>
      <tbody data-testid="TableProvider-Tbody-Component">
        <tr
          v-for="provider in state.allProvider"
          :key="provider.id"
          class="td-row"
          :data-testid="`TableProvider-TbodyRow-Component${provider.id}`"
          @click="
            e => setProvider(provider, (e.target as HTMLElement).parentElement)
          "
        >
          <td
            :data-testid="`TableProvider-TbodyFirstColumn-Component${provider.id}`"
          >
            {{ provider.inn }}
          </td>
          <td
            :data-testid="`TableProvider-TbodySecondColumn-Component${provider.id}`"
          >
            {{ provider.name }}
            <AlertTriangle
              v-if="provider?.attention"
              :text="provider?.description"
            />
          </td>
        </tr>
        <tr data-testid="TableProvider-TbodyLoadingRow-Component">
          <td data-testid="TableProvider-TbodyLoadingRow-Empty1">...</td>
          <td data-testid="TableProvider-TbodyLoadingRow-Empty2">...</td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="TableProvider-Loader-Component" />
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, watch } from 'vue';
import { ITableProviderProps } from '@/components/BaseProvider/interfaces/interfaces';
import { useCompanyStore } from '@/stores/company';
import { EnumCompanyType } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const companyStore = useCompanyStore();

const emit = defineEmits(['unmount', 'sortToMyObject']);
const props = withDefaults(defineProps<ITableProviderProps>(), {
  hide_filter_responsibil: true,
  attention: false,
  materialProviders: () => []
});

const state = reactive({
  span_provider: null,
  currentPage: 0,
  searchString: '',
  loader: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  materialProvidersFromProps: [],
  allProvider: computed(() => companyStore.allCompanies),
  allProviderCount: computed(() => companyStore.allCompaniesCount)
});

watch(
  () => state.allProvider,
  newValue => {
    if (newValue[0]?.id) {
      emit('unmount', state.allProvider[0]);
    }
  }
);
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

const setProvider = (provider, e) => {
  state.span_provider = eSelectSpan(state.span_provider, e);
  emit('unmount', provider);
};

const keySearch = async key => {
  state.loader = true;
  state.currentPage = 0;
  state.searchString = key;
  state.materialProvidersFromProps = [];
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  const materialProvidersIds = state.materialProvidersFromProps.map(
    currentProvider => currentProvider.id
  );
  await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    materialIds: materialProvidersIds,
    filterByTypes: [EnumCompanyType.provider]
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
    scrollElement: '.scroll-table'
  });
};
onMounted(async () => {
  state.loader = true;
  await updateData();
  state.loader = false;
});
</script>
<style scoped>
.scroll-table {
  height: 600px;
  overflow-y: scroll;
  direction: ltr;
  width: max-content;
}
</style>
