import useMarks from '@/api/marks';
import { IOption, IOptionWithHint } from '@/components/interface';
import useFilters from '@/extensions/filters/use-filter';
import useCalendar from '@/extensions/use-calendar';
import { TCroppedUser } from '@/stores/interfaces/users';
import { useOperationStore } from '@/stores/operation';
import { useUsersStore } from '@/stores/users';
import { getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { IRangeForDatePicker } from '@/utils/interface';
import { handleScroll } from '@/utils/pagination';
import { ModelMarks } from '@pksep/zod-shared';
import { nextTick, onMounted, onUnmounted, reactive, watch } from 'vue';

const useResultWorkTable = (
  options?: IExtenstionOptions & {
    filters?: {
      responsibleUserIds?: number[];
      selectTypeOperation?: number | null;
      rangeStart?: Date | null;
      rangeEnd?: Date | null;
      q?: string;
    };
  }
) => {
  const { fetchResultWorkMarks } = useMarks();
  const userStore = useUsersStore();
  const operationStore = useOperationStore();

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

  const { setQueries } = useFilters();

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string | undefined;
    responsibleUserIds: number[] | undefined;
    selectTypeOperation: number | null | undefined;
    isCanFetch: boolean;
    resultTime: number;
    userInitials: IOptionWithHint[];
    choosenUsers: string[];
    allTypeOperations: IOption<string>[];
    items: ModelMarks[];
    itemsTotalCount: number;
  }>({
    isScrolling: false,
    isCanFetch: true,
    page: 0,
    searchString: options?.filters?.q || '',
    responsibleUserIds: options?.filters?.responsibleUserIds || [],
    selectTypeOperation: options?.filters?.selectTypeOperation || null,
    resultTime: 0,
    userInitials: [],
    choosenUsers: [],
    allTypeOperations: [],
    items: [],
    itemsTotalCount: 0
  });

  watch(
    [() => state.searchString, range, () => state.responsibleUserIds],
    () => {
      if (!state.isCanFetch) return;
      clearPaginationData();
      fetchMarks();
    },
    {
      deep: true
    }
  );

  /**
   * Подгружает данные по результам работ
   * @returns
   */
  const fetchMarks = async (): Promise<ModelMarks[]> => {
    const fetch = async (): Promise<ModelMarks[]> => {
      state.isCanFetch = false;
      const date = getTimeForRequest(range.value);

      const res = await fetchResultWorkMarks({
        dateRange: date,
        page: state.page,
        responsibleUserIds: state.responsibleUserIds,
        searchString: state.searchString,
        selectTypeOperation: state.selectTypeOperation
          ? Number(state.selectTypeOperation)
          : null
      });

      state.items = state.items.concat(res.rows);
      state.itemsTotalCount = res.count;
      state.resultTime = res.resultTime;

      nextTick(() => {
        state.isCanFetch = true;
      });

      return res.rows;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(fetch)();

      return res;
    }

    return await fetch();
  };

  /** Вызывает подгрузку данных на страницу больше */
  const paginationFetch = async () => {
    state.page += 1;
    await fetchMarks();
  };

  /** Отслеживает момент скрола и вызывает пагинацию при прокрутки до конца */
  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /**
   * Меняет значение поиска для фильтра
   */
  const handleSearch = async (newValue: string): Promise<void> => {
    state.searchString = newValue;
    setPath();
  };

  /**
   * Сбрасывает пагинацию
   */
  const clearPaginationData = () => {
    state.page = 0;
    state.items = [];
    state.itemsTotalCount = 0;
  };

  /**
   * Обновляет range и устанавливает новые query
   * @param range
   */
  const handleRange = (range?: IRangeForDatePicker | null): void => {
    handleChange(range);
    setPath();
  };

  /**
   * Устанавливает переданных пользователей в фильтр
   * @param user
   */
  const unmountUser = (user: TCroppedUser[]): void => {
    state.userInitials = user.map(value => ({
      key: String(value.id),
      value: value.login,
      hint: value.initial
    }));

    state.responsibleUserIds = user.map(item => item.id);

    state.choosenUsers = user.map(item => String(item.id));

    setPath();
  };

  /**
   * Инициализация пользователей
   *
   * Получает из query id пользователей. Подгружает пользователей с сервера и устанавливает их в фильтер
   * @returns
   */
  const initUsersFilter = async (): Promise<void> => {
    if (state.responsibleUserIds.length === 0) return;
    const promises = [];

    const users: TCroppedUser[] = [];

    state.responsibleUserIds.forEach(id => {
      promises.push(
        (async () => {
          const user = await userStore.getUserById(id);

          if (user) users.push(user);
        })()
      );
    });

    await Promise.all(promises);

    unmountUser(users);
  };

  /**
   * Очищает значения в фильтре по пользователям
   */
  const clearUserFilter = (): void => {
    state.responsibleUserIds = [];
    state.choosenUsers = [];
    state.userInitials = [];
    setPath();
  };

  /**
   * Устанавливает операции в значение для запроса и обновляет query в путях
   * @param val
   */
  const unmountOperation = (val: string): void => {
    const operation = state.allTypeOperations.find(
      operation => operation.key === val
    );

    state.selectTypeOperation = Number(operation?.key);

    clearPaginationData();
    fetchMarks();

    setPath();
  };

  /**
   * Получает с сервера все типы операций и устанавливает их в фильтр по операция для выбора
   */
  const initOperation = async (): Promise<void> => {
    const typeOperations = await operationStore.getAllTypeOperations(true);

    state.allTypeOperations = typeOperations.map(operation => ({
      key: String(operation.id),
      value: operation.name
    }));
  };

  /**
   * Устанавливает query в путь
   */
  const setPath = (): void => {
    const usersStringIds = state.responsibleUserIds
      ? state.responsibleUserIds.map(String)
      : undefined;

    setQueries({
      q: state.searchString || undefined,

      startDate: range.value?.start ? range.value?.start.toString() : null,

      endDate: range.value?.end ? range.value?.end.toString() : null,

      typeOperation: state.selectTypeOperation
        ? state.selectTypeOperation.toString()
        : undefined,

      responsibleUserIds: usersStringIds
    });
  };

  /**
   * Сбрасывает фильтры
   */
  const reset = (): void => {
    state.isCanFetch = false;
    state.page = 0;
    state.searchString = '';
    state.responsibleUserIds = [];
    state.choosenUsers = [];
    state.userInitials = [];
    state.selectTypeOperation = null;
    range.value = {
      start: new Date(),
      end: new Date()
    };
    clearPaginationData();

    nextTick(() => {
      state.isCanFetch = true;
      setPath();
    });
  };

  onMounted(() => {
    clearPaginationData();
  });

  onUnmounted(() => {
    reset();
    clearPaginationData();
  });

  return {
    state,
    range,
    handleRange,
    fetchMarks,
    callPagination,
    clearPaginationData,
    handleSearch,
    reset,
    unmountUser,
    initUsersFilter,
    clearUserFilter,
    initOperation,
    unmountOperation
  };
};

export default useResultWorkTable;
