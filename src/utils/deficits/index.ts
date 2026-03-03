import { IzdType, moreMinusNum } from '@pksep/zod-shared';

/**
 * Добавляет Сущности поле "Мое количество"
 * И записывает в нее необходимое кол-во для заказа
 * По умолчанию это
 * Мин. Остаток *3 + Кол-во по заказам + Дефицит по заказам склада
 *  - Кол-во на складе + уже заказанное в производстве.
 * @param entity
 * @returns
 */
export const myQuantityForDeficit = (entity: any, type: IzdType) => {
  const shipments_kolvo =
    type === IzdType.product ? Number(entity.shipments_kolvo) : 0;
  const deficit_by_sclad =
    type === IzdType.product ? 0 : Number(entity.deficit_by_sclad);

  return (entity.myQuantity = moreMinusNum(
    entity.min_remaining * 3 +
      shipments_kolvo +
      deficit_by_sclad -
      (entity.quantity + entity.production_ordered)
  ));
};
