import { specificationItemsType } from '@/extensions/interface/interface';
import { ActionEntityTypes } from '@pksep/zod-shared';

const multiplyEntity = (entities: any[], kol: number): any[] => {
  return (
    entities?.map(entity => ({
      ...entity,
      quantity: entity.quantity * kol
    })) || []
  );
};

const sortEntity = (entities: any[]) =>
  entities.sort((a, b) => Number(a?.order) - Number(b?.order));

export const useSpecificationItems = ({
  entity,
  kol = 1,
  is = ActionEntityTypes.cbed
}): specificationItemsType[] => {
  if (is === ActionEntityTypes.detal) {
    return [
      {
        entities: sortEntity(multiplyEntity(entity.material, kol)),
        title: 'Расходные материалы (Тип РМ)',
        type: ActionEntityTypes.material
      }
    ];
  }

  return [
    {
      entities: sortEntity(multiplyEntity(entity.cbed, kol)),
      title: 'Сборочная единица (Тип Сб)',
      type: ActionEntityTypes.cbed
    },
    {
      entities: sortEntity(multiplyEntity(entity.detal, kol)),
      title: 'Детали (Тип Д)',
      type: ActionEntityTypes.detal
    },
    {
      entities: sortEntity(multiplyEntity(entity.pokDet, kol)),
      title: 'Стандартные или покупные детали (Тип ПД)',
      type: ActionEntityTypes.material
    },
    {
      entities: sortEntity(multiplyEntity(entity.material, kol)),
      title: 'Расходные материалы (Тип РМ)',
      type: ActionEntityTypes.material
    }
  ];
};
