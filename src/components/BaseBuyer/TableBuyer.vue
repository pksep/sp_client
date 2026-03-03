<template>
  <div
    class="scroll-table"
    :data-testid="props.dataTestid"
    @scroll="callPagination"
  >
    <QuickFilter
      v-if="props.attention"
      data-testid="TableBuyer-QuickFilter"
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
    <Loader v-if="state.loader" data-testid="TableBuyer-Loader" />
    <table class="provider_table" data-testid="TableBuyer-ProviderTable">
      <thead data-testid="TableBuyer-Thead">
        <tr data-testid="TableBuyer-Thead-Tr">
          <th data-testid="TableBuyer-thead-Inn">ИНН</th>
          <th data-testid="TableBuyer-Thead-Name" style="width: 440px">
            Наименование покупателя
          </th>
        </tr>
      </thead>
      <tbody data-testid="TableBuyer-Tbody">
        <tr data-testid="TableBuyer-Tbody-SearchRow">
          <td colspan="2">
            <Search
              data-testid="TableBuyer-Tbody-Search"
              :placeholder="`Поиск по наименованиям и ИНН`"
              @unmount="keySearch"
            />
          </td>
        </tr>
        <tr
          v-for="buyer in state.allBuyer"
          :key="buyer.id"
          class="td-row"
          :data-testid="`TableBuyer-Tbody-TrBuyer${buyer.id}`"
          @click="e => setBuyer(buyer, (e.target as HTMLElement).parentElement)"
        >
          <td :data-testid="`TableBuyer-Tbody-TrBuyerInn${buyer.id}`">
            {{ buyer.inn }}
          </td>
          <td :data-testid="`TableBuyer-Tbody-TrBuyerName${buyer.id}`">
            {{ buyer.name }}
            <AlertTriangle v-if="buyer?.attention" :text="buyer?.description" />
          </td>
        </tr>
        <tr data-testid="TableBuyer-Tbody-EmptyTr">
          <td data-testid="TableBuyer-Tbody-EmptyTd1">...</td>
          <td data-testid="TableBuyer-Tbody-EmptyTd2">...</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { EnumCompanyType, eSelectSpan } from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { ITableBuyerProps } from '@/components/BaseBuyer/interfaces/interfaces';
import { handleScroll } from '@/utils/pagination';
import { useCompanyStore } from '@/stores/company';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const companyStore = useCompanyStore();

const emit = defineEmits(['unmount', 'sortToMyObject']);
const props = withDefaults(defineProps<ITableBuyerProps>(), {
  attention: false,
  hide_filter_responsibil: true,
  dataTestid: 'TableBuyer-ScrollTable'
});

const state = reactive({
  span_buyer: null,
  currentPage: 0,
  searchString: '',
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  loader: false,
  allBuyer: computed(() => companyStore.allCompanies),
  allBuyerCount: computed(() => companyStore.allCompaniesCount)
});

watch(
  () => state.allBuyer,
  newValue => {
    if (newValue[0]?.id) {
      emit('unmount', state.allBuyer[0]);
    }
  }
);
watch([() => state.isSortedByAttention, () => state.isSortedByDate], () => {
  keySearch('');
});

const setBuyer = (buyer, e) => {
  state.span_buyer = eSelectSpan(state.span_buyer, e);
  emit('unmount', buyer);
};

const keySearch = async key => {
  state.loader = true;
  state.currentPage = 0;
  state.searchString = key;
  companyStore.clearCompanyPagination();
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    filterByTypes: [EnumCompanyType.provider]
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allBuyerCount,
    itemsLength: state.allBuyer.length,
    state: state,
    scrollElement: '.scroll-table'
  });

  state.loader = false;
};
onMounted(async () => {
  state.loader = true;
  companyStore.clearCompanyPagination();
  await updateData();
  state.loader = false;
});
</script>

<style scoped>
.scroll-table {
  height: 90vh;
  max-height: 650px;
}
</style>
