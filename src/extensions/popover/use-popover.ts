import { reactive } from 'vue';

/**
 * composable функция для управления множеством popover'ом, находящиемся в таблице
 * и требующие открытие popover при клике на внешний элемент (td)
 * при проблеме с открытием по td добавить .stop(stopPropagation)
 */
const usePopover = () => {
  const state = reactive<{
    popoverOpen: Record<string | number, boolean>;
    clickedOpenPopoverElement: HTMLElement | null;
  }>({
    popoverOpen: {},
    clickedOpenPopoverElement: null
  });

  /**
   *
   * Декоратор для добавления обработки event при открытие
   * Если существует уже открытый элемент, то проверям не тот ли на который кликнули,
   * если не тот, то закрываем все другие открытые
   * @param calle
   * @returns {void}
   */
  const openDecorator = <T extends (id: number | string) => any>(
    calle: T
  ): ((id: number | string, event?: Event) => void) => {
    return (id, event) => {
      if (event && event.target) {
        const target = event.target as HTMLElement;

        if (
          state.clickedOpenPopoverElement &&
          !state.clickedOpenPopoverElement.contains(target)
        ) {
          closeAllPopovers();
        }

        state.clickedOpenPopoverElement = target;

        window.addEventListener('click', handleAnothereClick, {
          capture: true
        });
      }

      calle(id);
    };
  };

  /**
   * Переключаем состояние popover между false и true
   * @param {number | string} id
   * @param {Event} [event]
   */
  const togglePopover = openDecorator((id: number | string): void => {
    if (!state.popoverOpen[id]) {
      openPopover(id);
      return;
    } else {
      closePopover(id);
    }
  });

  /**
   * Открытие popover
   * @param {string | number} id,
   * @param {Event} [event]
   */
  const openPopover = openDecorator((id: string | number): void => {
    closeAllPopovers();
    state.popoverOpen[id] = true;
  });

  /**
   * Закрытие popover
   * @param {string | number} id
   * @returns {void}
   */
  const closePopover = (id: string | number): void => {
    if (!state.popoverOpen[id]) return;

    state.popoverOpen[id] = false;
  };

  /**
   * Добавляем обработчик событий для клика по другом элементу, чтобы закрыть предыдущий открытый элемент
   * Особенность в реализации через capture, т.к. некоторые элементы могут иметь stopPropagation и обычная проверка
   * не сработает
   * @param {Event} event
   */
  const handleAnothereClick = (event: Event): void => {
    if (event && event.target) {
      const target = event.target as HTMLElement;

      if (
        state.clickedOpenPopoverElement &&
        !state.clickedOpenPopoverElement.contains(target)
      ) {
        closeAllPopovers();
      }

      state.clickedOpenPopoverElement = null;

      window.removeEventListener('click', handleAnothereClick, {
        capture: true
      });
    }
  };

  /**
   * Выставляем все is-show - false
   */
  const closeAllPopovers = (): void => {
    for (const key in state.popoverOpen) {
      state.popoverOpen[key] = false;
    }
  };

  return { state, openPopover, togglePopover, closePopover };
};

export default usePopover;
