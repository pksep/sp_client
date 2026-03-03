import { IHandlePagination, IHandleScroll } from './types/types';

/**
 * Поднимает текущее положение экрана пользователя на тот,
 * что был до загрузки дополнительных элементов
 * @param savedScrollTop
 * @param scrollElement
 * @param doc
 */
const scrollUp = (
  savedScrollTop: number,
  scrollElement: string,
  doc: Document | HTMLElement
): void => {
  const scrollBlock = doc.querySelector(scrollElement);
  scrollBlock.scrollTop = savedScrollTop;
};

/**
 * Реализация функции бесконечной пагинации
 */
const handleScroll = async (data: IHandleScroll): Promise<void> => {
  if (data.state.isScrolling) return;

  const scrollBlock = data.event.target as HTMLElement;
  const scrollBottom =
    scrollBlock.scrollHeight - scrollBlock.clientHeight - scrollBlock.scrollTop;
  const currentScrollTop = scrollBlock.scrollTop;
  const shouldFetchFiles =
    scrollBottom < scrollBlock.clientHeight * 0.15 &&
    data.itemsCount > data.itemsLength;

  if (shouldFetchFiles) {
    data.state.isScrolling = true;
    await data.fetchFunction();
    scrollUp(currentScrollTop, data.scrollElement, data.doc || document);
    setTimeout(() => {
      data.state.isScrolling = false;
    }, 300);
  }
};

const handlePagination = async (data: IHandlePagination): Promise<any> => {
  if (data.itemsCount > data.itemsLength) {
    return await data.fetchFunction();
  }

  return null;
};

export { handleScroll, handlePagination };
