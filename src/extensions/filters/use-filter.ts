import { useRoute, useRouter } from 'vue-router';

/**
 * composable для общих функций фильтрации
 *
 * - setQueries функция для замены query параметров
 * @returns
 */
const useFilters = () => {
  const route = useRoute();
  const router = useRouter();

  /**
   * Добавляет в текущий путь переданные query параметры с сохранением старых
   * @param queries
   */
  const setQueries = (
    queries: Record<string, string | string[] | undefined>
  ): void => {
    const { name, params } = route;

    const query = {
      ...route.query,
      ...queries
    };

    router.replace({
      name,
      query,
      params
    });
  };

  return {
    setQueries
  };
};

export default useFilters;
