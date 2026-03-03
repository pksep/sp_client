import {
  IComingProviderItemWithSelect,
  IProviderItem,
  TProviderDirectionType
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';

import { IExtenstionOptions } from '@/utils/extensions/interface';
import { ModelCompany, UnitsEnum } from '@pksep/zod-shared';

import { computed, nextTick, reactive, watch } from 'vue';

/**
 * Функция для обработки поведения таблиц прихода от поставщиков
 * @param options
 * @returns
 */
const useComingProviderTable = (options?: IExtenstionOptions) => {
  const switchTypeDirectionItems = computed(() =>
    state.arrTypeDirection.map(item => item.label)
  );

  const switchTypeEntityItems = computed(() =>
    state.arrTypeEntity.map(item => item.label)
  );

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    typeEntity: RecourcesEntityEnum;
    typeDirection: TProviderDirectionType;
    selectedProvider: ModelCompany | null;
    arrTypeDirection: {
      label: string;
      value: TProviderDirectionType;
    }[];
    arrTypeEntity: {
      label: string;
      value: RecourcesEntityEnum;
    }[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    typeEntity: RecourcesEntityEnum.material,
    typeDirection: 'all',
    selectedProvider: null,
    arrTypeDirection: [
      {
        label: 'Все',
        value: 'all'
      },
      {
        label: 'Материалы для деталей',
        value: 'forDetal'
      },
      {
        label: 'Покупные детали',
        value: 'buying'
      },
      {
        label: 'Расходные материалы',
        value: 'consumables'
      }
    ],
    arrTypeEntity: [
      {
        label: 'Материалы',
        value: RecourcesEntityEnum.material
      },
      {
        label: 'Инструмент',
        value: RecourcesEntityEnum.instrument
      },
      {
        label: 'Оборудование',
        value: RecourcesEntityEnum.equipment
      },
      {
        label: 'Техника и инвентарь',
        value: RecourcesEntityEnum.inventary
      }
    ]
  });

  watch([() => state.searchString, () => state.typeDirection], async () => {
    await nextTick();
    clearPagination();
    await fetchProviderItemsComing();
  });

  const fetchProviderItemsComing = async (): Promise<IProviderItem[]> => {
    const func = async (): Promise<IProviderItem[]> => {
      return getMockProvider();
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchProviderItemsComing();
  };

  /**
   * Обрабатывает подгрузку данны с помощью пагинации
   * TODO расскоментить при реализации бэка
   * @param event
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const callPagination = (event: Event): void => {
    // handleScroll({
    //   event,
    //   fetchFunction: paginationFetch,
    //   filesCount: ___.value,
    //   allFilesLength: ___.value.length,
    //   state: state,
    //   scrollElement: '.coming-table .scroll-wrapper__slot',
    //   doc: document
    // });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      // TODO Добавить очистку при реализации бэка
      // .clearAssemble();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getProviderItemsComing = (
    items: IProviderItem[]
  ): IComingProviderItemWithSelect[] => {
    const result: IComingProviderItemWithSelect[] = items.map(item => ({
      ...item,
      isSelected: false
    }));

    return result;
  };

  /**
   * Обрабатывает изменение типа предназначения используемой сущности из компонента  YSwitch
   * @param choosed
   */
  const unmountSwitchTypeDirection = (choosed: {
    index: number;
    value: string;
  }): void => {
    const type = state.arrTypeDirection.find(
      type => type.label === choosed.value
    );

    if (type) {
      state.typeDirection = type.value;
    }
  };

  /**
   * Обрабатывает изменение типа использумой сущности из компонента  YSwitch
   * @param choosed
   */
  const unmountSwitchTypeEntity = (choosed: {
    index: number;
    value: string;
  }): void => {
    const type = state.arrTypeEntity.find(type => type.label === choosed.value);

    if (type) {
      state.typeEntity = type.value;
    }
  };

  /**
   * Сбрасывает фильтров
   */
  const resetFilters = (): void => {
    state.typeEntity = RecourcesEntityEnum.material;
    state.typeDirection = 'all';
    state.selectedProvider = null;
    state.searchString = '';
  };

  /**
   * Моковые данные
   * TODO удалить при реализации бэка
   */
  const getMockProvider = (): IProviderItem[] => {
    const mock = [
      {
        id: 0,
        countParish: 1,
        name: 'Штурвал',
        note: 'Деревянный',
        sum: 0,
        type: RecourcesEntityEnum.instrument,
        unitType: UnitsEnum.pc
      },
      {
        id: 2,
        countParish: 4,
        name: 'Машина',
        note: 'Крутая',
        sum: 0,
        type: RecourcesEntityEnum.inventary,
        unitType: UnitsEnum.pc
      },
      {
        id: 3,
        countParish: 1,
        name: 'Камень',
        note: '',
        sum: 0,
        type: RecourcesEntityEnum.material,
        unitType: UnitsEnum.pc
      }
    ];

    const result =
      state.searchString === ''
        ? mock
        : mock.filter(item => {
            const search = state.searchString.toLocaleLowerCase();
            const name = item.name.toLocaleLowerCase();

            return name.includes(search);
          });

    return result;
  };

  return {
    state,
    fetchProviderItemsComing,
    callPagination,
    paginationFetch,
    clearPagination,
    getProviderItemsComing,
    getMockProvider,
    unmountSwitchTypeDirection,
    unmountSwitchTypeEntity,
    switchTypeDirectionItems,
    switchTypeEntityItems,
    resetFilters
  };
};

export default useComingProviderTable;
