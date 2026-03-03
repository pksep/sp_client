import { useShipmentStore } from '@/stores/shipments';
import { IUseOrderShipments } from '@/UI/OrderFilter/interface';
import { handleScroll } from '@/utils/pagination';
import {
  IzdType,
  ModelShipmentListItem,
  ShipmentsListPaginationResponseDto
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, watch } from 'vue';
import { ref } from 'vue';

const useOrderShipments = (
  options: IUseOrderShipments = {
    isLight: true,
    scrollSelector: '.scroll-wrapper__slot'
  }
) => {
  const useShipment = useShipmentStore();
  const { getShipmentsCount } = storeToRefs(useShipment);

  const getShipments = computed(
    () => useShipment.getShipments as ModelShipmentListItem[]
  );

  const searchString = ref<string>('');
  const page = ref<number>(1);
  const attributes = ref<string[]>(['buyerName', 'productName']);
  const modelsInclude = ref<IzdType[]>(options.modelsInclude || []);

  const state = ref<{
    isScrolling: boolean;
  }>({
    isScrolling: false
  });

  watch(
    () => searchString.value,
    async newSearchString => {
      searchString.value = newSearchString;
      page.value = 1;
      useShipment.clearShipments();
      await fetchShipmentPagination();
    }
  );

  const fetchShipmentPagination =
    async (): Promise<ShipmentsListPaginationResponseDto | null> => {
      const res = await useShipment.fetchAllShipmentsListPagination(
        {
          searchString: searchString.value,
          page: page.value,
          attributes: attributes.value,
          modelsInclude: JSON.stringify(modelsInclude.value)
        },
        options.isLight
      );

      return res;
    };

  const paginationFetch = async (): Promise<void> => {
    page.value++;
    await fetchShipmentPagination();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getShipmentsCount.value,
      itemsLength: getShipments.value.length,
      state: state,
      scrollElement: options.scrollSelector || '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    page.value = 1;
    attributes.value = ['buyerName', 'productName', 'companyName'];
    modelsInclude.value = options.modelsInclude || [];
    searchString.value = '';
    useShipment.clearShipments();
  };

  return {
    searchString,
    page,
    attributes,
    modelsInclude,
    getShipments,
    getShipmentsCount,
    fetchShipmentPagination,
    callPagination,
    paginationFetch,
    resetFilter
  };
};

export default useOrderShipments;
