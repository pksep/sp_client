import { TMarkResultFetch } from '@/extensions/interface/interface';
import { useMarkStore } from '@/stores/marks';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { computed, reactive, ref } from 'vue';

const useMarkTable = () => {
  const markStore = useMarkStore();
  const { getMarksCount, getMarks } = storeToRefs(markStore);
  const state = reactive<{ isScrolling: boolean }>({
    isScrolling: true
  });
  const page = ref<number>(0);
  const searchString = ref<string | undefined>();

  const sortedMarkByDate = computed(() =>
    getMarks.value.slice().sort((a, b) => {
      return (
        getDateFromNormal(b.date_build).getTime() -
        getDateFromNormal(a.date_build).getTime()
      );
    })
  );

  const updateData = async (data: TMarkResultFetch): Promise<void> => {
    await markStore.fetchResultWorkMarks({
      page: page.value,
      searchString: searchString.value,
      ...data
    });
  };

  const paginationFetch = async (data: TMarkResultFetch) => {
    page.value += 1;
    await updateData(data);
  };

  const callPagination = (event: Event, data: TMarkResultFetch) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch.bind(null, data),
      itemsCount: getMarksCount.value,
      itemsLength: getMarks.value.length,
      state: state,
      scrollElement: '.result-work__table-scroll'
    });
  };

  const clearMarkResults = (): void => {
    markStore.clearMarksData();
    page.value = 0;
  };

  return {
    getMarks,
    getMarksCount,
    sortedMarkByDate,
    state,
    page,
    searchString,
    updateData,
    paginationFetch,
    callPagination,
    clearMarkResults
  };
};

export default useMarkTable;
