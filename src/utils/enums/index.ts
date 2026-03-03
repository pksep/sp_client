import { ActionEntityTypes } from '@pksep/zod-shared';

export enum MonthEnum {
  january = 'january',
  february = 'february',
  march = 'march',
  april = 'april',
  may = 'may',
  june = 'june',
  july = 'july',
  august = 'august',
  september = 'september',
  october = 'october',
  november = 'november',
  december = 'december'
}

export enum RecourcesEntityEnum {
  material = ActionEntityTypes.material,
  instrument = ActionEntityTypes.instrument,
  equipment = ActionEntityTypes.equipment,
  inventary = ActionEntityTypes.inventary
}

export enum OnlineBoardEnum {
  onlineBoard = 'onlineBoard',
  onlineBoardProduction = 'onlineBoardProduction',
  onlineBoardProductionMO = 'onlineBoardProductionMO'
}

export enum ProductTypeEnum {
  product = 'ИЗД',
  cbed = 'СБ',
  detal = 'Д'
}

export enum ItemTypeEnum {
  material = 'Материал',
  instrument = 'Инструмент',
  equipment = 'Оборудование',
  inventary = 'Техника'
}
