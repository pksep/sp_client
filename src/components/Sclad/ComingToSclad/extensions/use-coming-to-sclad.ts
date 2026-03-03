import {
  IComingToScladWaybill,
  TComingToScladWaybillProvider
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import useCalendar from '@/extensions/use-calendar';
import useTransate from '@/extensions/use-translate';
import { useWaybillsStore } from '@/stores/waybills';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  ModelWaybill,
  StockOrderType,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import useOrderTooltip from '@/components/Sclad/Order/extension/use-order-tooltip';
import { useRoute, useRouter } from 'vue-router';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { IRangeForDatePicker } from '@pksep/yui';
import { TOrderTypeTooltip } from '@/components/Sclad/Order/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';

const useComingToSclad = (
  options?: IExtenstionOptions & {
    filters?: {
      q?: string;
      rangeStart?: Date | null;
      rangeEnd?: Date | null;
      type?: WaybilTypeComingEnums;
    };
  }
) => {
  const waybillsStore = useWaybillsStore();
  const { $tt } = useTransate();
  const { range, handleChange } = useCalendar({
    defaultRange: {
      start:
        options?.filters?.rangeStart !== undefined
          ? options.filters.rangeStart
          : new Date(),
      end:
        options?.filters?.rangeEnd !== undefined
          ? options.filters.rangeEnd
          : new Date()
    }
  });

  const route = useRoute();
  const router = useRouter();

  const { getTooltipByWaybill, getTooltipTotalSumByWaybill } =
    useOrderTooltip();

  const { getAllWaybills, getAllWaybillsCount } = storeToRefs(waybillsStore);

  const {
    types: switchType,
    handleSwitch,
    getLabelByValue
  } = useSwitch([
    {
      label: 'Сборка',
      value: WaybilTypeComingEnums.cbed
    },
    {
      label: 'Металлообработка',
      value: WaybilTypeComingEnums.metal
    },
    {
      label: 'Компания',
      value: WaybilTypeComingEnums.provider
    }
  ]);

  const state = reactive<{
    isScrolling: boolean;
    searchString: string;
    page: number;
    typeComing: WaybilTypeComingEnums;
  }>({
    isScrolling: false,
    page: 0,
    searchString: options?.filters?.q || '',
    typeComing: options?.filters?.type || WaybilTypeComingEnums.cbed
  });

  const selecteSwitchLabel = computed(() => getLabelByValue(state.typeComing));

  watch([() => state.searchString, () => state.typeComing], async () => {
    clearPagination();
    await fetchWaybill();
  });

  watch(
    range,
    async () => {
      clearPagination();
      await fetchWaybill();
    },
    {
      deep: true
    }
  );

  const fetchWaybill = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const date = getTimeForRequest(range.value);
      const res = await waybillsStore.fetchWaybill({
        searchString: state.searchString,
        page: state.page,
        dateRange: date,
        typeComing: state.typeComing
      });

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchWaybill();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getAllWaybillsCount.value,
      itemsLength: getAllWaybills.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    state.searchString = '';
    range.value = {
      start: new Date(),
      end: new Date()
    };
    clearPagination();
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      waybillsStore.clearWaybill();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  // Получаем все накладные в форматированном виде
  const getWaybills = (waybills: ModelWaybill[]): IComingToScladWaybill[] => {
    const result: IComingToScladWaybill[] = waybills.map(waybill => {
      const arrivalDate = getLocalDate(waybill.createdAt, '-');

      const titleFile = waybill.documents.length ? waybill.documents[0] : null;

      const [providerName, providerType] = getProvider(waybill);

      const sum = getSum(waybill);

      const tooltips = getTooltipByWaybill(waybill);
      const tooltipTotalSum = getTooltipTotalSumByWaybill(waybill);

      let tooltipType: TOrderTypeTooltip = 'dilivery';

      if (waybill.type_сoming === WaybilTypeComingEnums.cbed) {
        tooltipType = StockOrderType.ass;
      } else if (waybill.type_сoming === WaybilTypeComingEnums.metal) {
        tooltipType = StockOrderType.metall;
      }

      return {
        ...waybill,
        arrivalDate,
        titleFile,
        providerName,
        providerType,
        sum,
        tooltips,
        tooltipTotalSum,
        tooltipType
      };
    });

    return result;
  };

  // получаем тип провадера
  const getProvider = (
    waybill: ModelWaybill
  ): [string, TComingToScladWaybillProvider] => {
    let provider = $tt('comingToSclad.table.providers.warehouse');
    let providerType: TComingToScladWaybillProvider = 'default';

    switch (waybill.type_сoming) {
      case WaybilTypeComingEnums.metal:
        provider = $tt('comingToSclad.table.providers.metalloworking');
        providerType = 'blue';
        break;

      case WaybilTypeComingEnums.cbed:
        provider = $tt('comingToSclad.table.providers.assembly');
        providerType = 'violet';
        break;

      case WaybilTypeComingEnums.provider:
        provider =
          waybill?.company?.name ||
          $tt('comingToSclad.table.providers.company');
        providerType = 'green';
        break;

      default:
        provider = $tt('comingToSclad.table.providers.company');
        providerType = 'green';
        break;
    }

    return [provider, providerType];
  };

  const getSum = (waybill: ModelWaybill): string => {
    const product = waybill.waybill_product;

    if (!product) return '';

    let count = 0;
    const pars = product;
    for (const prod of pars) {
      count = count + Number(prod.quantity) * Number(prod.sum);
    }
    return count.toString();
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
    setPath();
  };

  const unmountSwitch = (
    choosed: ISwitchEmitItem<WaybilTypeComingEnums>
  ): void => {
    const type = handleSwitch(choosed);

    if (type) state.typeComing = type;
    setPath();
  };

  const handleRange = (range?: IRangeForDatePicker | null): void => {
    handleChange(range);
    setPath();
  };

  const setPath = (): void => {
    const { name } = route;

    const query = {
      ...route.query,

      q: state.searchString || undefined,

      type: state.typeComing.toString(),

      rangeStart: range.value?.start ? range.value?.start.toString() : null,

      rangeEnd: range.value?.end ? range.value?.end.toString() : null
    };

    router.replace({
      name,
      query
    });
  };

  return {
    state,
    range,
    handleRange,
    callPagination,
    clearPagination,
    fetchWaybill,
    resetFilter,
    getWaybills,
    unmountSearch,
    switchType,
    unmountSwitch,
    selecteSwitchLabel
  };
};

export default useComingToSclad;
