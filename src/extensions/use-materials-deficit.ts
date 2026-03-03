import {
  returnEzName,
  lessPlusNum,
  moreMinusNum,
  IUnitsMeasurement
} from '@pksep/zod-shared';

export function getMaterialDeficit() {
  // Получаем количество строк = кол-во единиц измерения у объекта
  const getRowspanCount = (item): number => {
    let rowspan = 2;
    if (this.typeCategory == 'mat') {
      let useds = 0;
      item.units_measurement.forEach(() => {
        useds += 1;
      });
      rowspan += useds ? useds - 1 : 0;
    }

    return rowspan;
  };

  const getUsedUnitsMeasurement = (
    item: any,
    inx: number
  ): IUnitsMeasurement => {
    const filteredUsedUnit = item.units_measurement;
    const findItem = filteredUsedUnit[inx - 1];
    return findItem;
  };

  // Получаем остаток
  const getQuantity = (item: any, inx: number): number => {
    if (this.typeCategory == 'mat') {
      const { quantity } = this.getUsedUnitsMeasurement(item, inx);
      return quantity;
    }

    return item.quantity;
  };

  // Получаем единицу измерения
  const getUnit = (item: any, inx: number): string => {
    if (this.typeCategory == 'mat') {
      const { unitTypeId } = this.getUsedUnitsMeasurement(item, inx);
      if (unitTypeId) return returnEzName(unitTypeId);
    }

    return 'шт';
  };

  // Дефицит
  const getDeficit = (item: any, inx: number): number => {
    if (this.typeCategory == 'mat') {
      const { shipments, min_remaining, quantity } =
        this.getUsedUnitsMeasurement(item, inx);

      return lessPlusNum(quantity - (shipments + min_remaining));
    }

    return lessPlusNum(
      item.quantity - (item.shipments_kolvo + item.min_remaining)
    );
  };

  /**
   * Потребность по заказам склада
   */
  const warehouseRequirement = (item: any, inx: number): number => {
    return moreMinusNum(this.getDeficit(item, inx));
  };

  /**
   * Получаем стоимость
   * @param {*} item
   * @param {*} inx
   */
  const getCostForItem = (item: any, inx: number): number => {
    if (this.typeCategory == 'mat') {
      const { price } = this.getUsedUnitsMeasurement(item, inx);

      return price;
    }

    const price = Number(item.price);
    if (!isNaN(price)) return price;
    return 0;
  };

  // Дефицит в рублях
  const getDeficitInPrice = (item: any, inx: number): number => {
    const deficit = -this.getDeficit(item, inx);

    return deficit * this.getCostForItem(item, inx);
  };

  // Расход на план
  const getPlanResidue = (item: any, inx: number): number => {
    return this.getDeficit(item, inx);
  };

  // Остаток на дату
  const getBalanceDate = (item: any, inx: number): number => {
    return this.getDeficit(item, inx);
  };

  // План Остаток
  const getPlanBalance = (item: any, inx: number): number => {
    return this.getDeficit(item, inx);
  };

  // Cреднестат расход
  const getAverageConsumption = (item: any, inx: number): number => {
    return this.getDeficit(item, inx);
  };

  // Мин остаток
  const getMinRemaining = (item: any, inx: number): number => {
    if (this.typeCategory == 'mat') {
      const { min_remaining } = this.getUsedUnitsMeasurement(item, inx);
      return min_remaining;
    }

    return item.min_remaining;
  };

  // Рекомендуемый остаток
  const getRecommendedResidual = (item: any, inx: number): number => {
    return this.getMinRemaining(item, inx) * 3;
  };

  /**
   * Рекомендуемый заказ
   * @param {*} item
   * @param {*} inx
   * @returns
   */
  const getRecommendedOrder = (item: any, inx: number): number => {
    return -this.getDeficit(item, inx);
  };

  /**
   * Дата прихода
   * @param {*} item
   * @param {*} inx
   * @returns
   *
   * TODO:
   * 	- Искать приходы по конкретной ЕИ
   */
  const getDateComing = (item: any): string => {
    if (!item?.deliveries?.length) return '-';

    const { deliveries } = item;
    const ds = new Date(deliveries[0]?.date_shipments);
    if (!isNaN(ds.getTime())) return new Date(ds).toLocaleDateString('ru-RU');

    return '-';
  };

  // План остаток после план прихода
  const getPlanBalabceAfterIncomePlan = (item: any, inx: number): number => {
    const deficit = this.getDeficit(item, inx);

    if (this.typeCategory == 'mat') {
      const { delivery } = this.getUsedUnitsMeasurement(item, inx);

      return deficit + delivery;
    }

    return deficit + item.delivery_ordered;
  };

  // План дефицит/профицит
  const getPlanDeficitSurplus = (item, inx) => {
    return this.getPlanBalabceAfterIncomePlan(item, inx);
  };

  // Статус
  const getStatus = (item: any, inx: number): boolean => {
    const balance = this.getPlanBalabceAfterIncomePlan(item, inx);

    if (!balance || balance < 0) return false;
    return true;
  };

  return {
    getRowspanCount,
    getUsedUnitsMeasurement,
    getQuantity,
    getUnit,
    getDeficit,
    warehouseRequirement,
    getCostForItem,
    getDeficitInPrice,
    getPlanResidue,
    getBalanceDate,
    getPlanBalance,
    getAverageConsumption,
    getMinRemaining,
    getRecommendedResidual,
    getRecommendedOrder,
    getDateComing,
    getPlanBalabceAfterIncomePlan,
    getPlanDeficitSurplus,
    getStatus
  };
}
