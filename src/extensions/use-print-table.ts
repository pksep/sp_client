import { ref } from 'vue';

/**
 * Скрывает Th по переданным html Ids
 * @param {*} arrHideIds
 * @returns
 */
export function usePrintTable(arrHideIds = []) {
  const hide_ths_print = ref(arrHideIds);

  const showOrHiddenTh = (id): boolean => {
    for (const item of hide_ths_print.value) {
      if (item === id) return false;
    }
    return true;
  };

  const thToggleShow = (id): void => {
    let find = false;
    for (const inx in hide_ths_print.value) {
      if (hide_ths_print.value[inx] === id) {
        find = true;

        hide_ths_print.value.splice(Number(inx), 1);
        break;
      }
    }
    if (!find) hide_ths_print.value.push(id);
  };

  return { showOrHiddenTh, thToggleShow, hide_ths_print };
}
