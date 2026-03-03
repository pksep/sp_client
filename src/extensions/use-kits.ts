import { moreMinusNum } from '@pksep/zod-shared';
import { StatusKitsEnum } from '@/extensions/interface/interface';

export const statusKits = ['В работе', 'Выполняется', 'Готово'];

export function useKits() {
  const statusComplited = ({ collected, kolvo_shipments }): StatusKitsEnum => {
    if (collected === undefined || kolvo_shipments === undefined)
      return StatusKitsEnum.work;

    if (!collected) return StatusKitsEnum.work; // В работе
    if (collected > 0) return StatusKitsEnum.processing; // Выполняется
    if (collected >= kolvo_shipments) return StatusKitsEnum.ready; // Готово
  };
  /**
   *
   * @param {*} param0
   * @returns Собрано/Осталось собрать/Передано/Осталось передать
   */
  const kitsVariables = ({ collected, submitted, kolvo_shipments }): string => {
    const left_collected = moreMinusNum(kolvo_shipments - collected); // Осталось соборать
    const left_submitted = moreMinusNum(collected - submitted); // Осталось передать

    return `${collected} | ${left_collected} | ${submitted} | ${left_submitted}`;
  };
  /**
   *
   * @param {*} param0
   * @returns Надо сбрать/Сборано/Осталось собрать/Передано/Осталось передать
   */
  const kitsVariablesFull = ({
    collected,
    submitted,
    kolvo_shipments
  }): string => {
    const left_collected = moreMinusNum(kolvo_shipments - collected); // Осталось соборать
    // Осталось передать
    // = собранные - переданные
    const left_submitted = moreMinusNum(collected - submitted);

    return `${kolvo_shipments} | ${collected} | ${left_collected} | ${submitted} | ${left_submitted}`;
  };

  return { statusComplited, kitsVariables, kitsVariablesFull };
}
