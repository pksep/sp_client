import { IOptionsUseActionTable } from '@/extensions/actions/interface';
import { useActionsStore } from '@/stores/actions';
import ActionsByParamDto from '@/stores/dto/actions/actions-by-param.dto';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { reactive, ref } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';

const useActionTable = (options?: IOptionsUseActionTable) => {
  const actionStore = useActionsStore();
  const { getActions, getActionsCount } = storeToRefs(actionStore);
  const searchString = ref<string>('');
  const state = reactive<{
    isScrolling: boolean;
    page: number;
  }>({
    isScrolling: false,
    page: 0
  });

  const fetchActions = async (data: ActionsByParamDto): Promise<void> => {
    const res = await actionStore.fetchActionsByObject({
      typeObject: data.type_object,
      offset: state.page,
      idObject: data.id_object,
      operationId: data.operationId,
      responsibleId: data.responsible_id,
      searchString: data.searchString || searchString.value,
      rangeDate: getTimeForRequest(data.rangeDate)
    });

    state.actions = [...state.actions, ...res.rows];
    state.count = res.count;
  };

  const paginationFetch = async (data: ActionsByParamDto) => {
    state.page += 1;
    await fetchActions(data);
  };

  const callPagination = (event: Event, data: ActionsByParamDto): void => {
    if (options.loader) options.loader = true;

    handleScroll({
      event,
      fetchFunction: paginationFetch.bind(null, data),
      itemsCount: state.count,
      itemsLength: getActions.value.length,
      state,
      scrollElement: '.table-action__table'
    });

    if (options.loader) options.loader = false;
  };

  const clearActions = (): void => {
    state.page = 0;
    state.actions = [];
    actionStore.clearAllActions();
  };

  return {
    getActions,
    getActionsCount,
    state,
    fetchActions,
    paginationFetch,
    clearActions,
    searchString,
    callPagination
  };
};

export default useActionTable;
