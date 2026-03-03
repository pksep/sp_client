import { MaterialCharacterTypeEnum } from '../enums/enums';

export const defaultCharacteristic = {
  length: {
    id: 6,
    isActive: false,
    name: 'Длина (Д)',
    measure: 'мм',
    type: MaterialCharacterTypeEnum.permanent
  },
  width: {
    id: 6,
    isActive: false,
    name: 'Ширина (Ш)',
    measure: 'мм',
    type: MaterialCharacterTypeEnum.permanent
  },
  height: {
    id: 6,
    isActive: false,
    name: 'Высота (В)',
    measure: 'мм',
    type: MaterialCharacterTypeEnum.permanent
  },
  wallThickness: {
    id: 6,
    isActive: false,
    name: 'Толщина стенки (ТС)',
    measure: 'мм',
    type: MaterialCharacterTypeEnum.permanent
  },
  outsideDiameter: {
    id: 6,
    isActive: false,
    name: 'Наружный диаметр (НД)',
    measure: 'мм',
    type: MaterialCharacterTypeEnum.permanent
  },
  thickness: {
    id: 6,
    isActive: false,
    name: 'Толщина (Т)',
    measure: 'мм',
    type: MaterialCharacterTypeEnum.permanent
  },
  areaCrossSectional: {
    id: 8,
    isActive: true,
    name: 'Площадь сечения (ПС)',
    measure: 'м.кв',
    type: MaterialCharacterTypeEnum.variable
  }
};
