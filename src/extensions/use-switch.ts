import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import { ref } from 'vue';

/**
 * Composable функция для обработки YSwitch компонента с заменой значение на другое имя
 */
const useSwitch = <T>(arrSwitchEntity: ISwtichItem<T>[]) => {
  const types = ref(arrSwitchEntity.map(item => item.label));

  /**
   * Возвращает значение по label
   *
   * Используется для события изменения в YSwitch
   * @param choosed
   * @returns
   */
  const handleSwitch = (choosed: ISwitchEmitItem<T>): T | undefined => {
    const type = arrSwitchEntity.find(type => type.label === choosed.value);

    return type?.value;
  };

  /**
   * Возвращает label по значению
   * @param value
   * @returns
   */
  const getLabelByValue = (value: T): string => {
    const type = arrSwitchEntity.find(type => type.value === value);

    return type?.label || '';
  };

  return {
    types,
    handleSwitch,
    getLabelByValue
  };
};

export default useSwitch;
