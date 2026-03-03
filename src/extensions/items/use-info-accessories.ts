import type {
  ModelCompany,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@pksep/zod-shared';

const parentElement = (e: Event): HTMLElement =>
  (e.target as HTMLElement).parentElement;

export const useAccessories = ({ entries, functions }): any => [
  {
    name: 'Изделие',
    entries: entries.products,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ],
    clickFn: (e: Event, product: any): HTMLElement =>
      functions.products(parentElement(e), product)
  },
  {
    name: 'Сборочная единица',
    entries: entries.cbeds,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ],
    clickFn: (e: Event, cbed: any): HTMLElement =>
      functions.cbeds(parentElement(e), cbed)
  },
  {
    name: 'Деталь',
    entries: entries.detals,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ],
    clickFn: (e: Event, detal: any): HTMLElement =>
      functions.detals(parentElement(e), detal)
  },
  {
    name: 'Материал',
    entries: entries.materials,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event, material: ModelMaterial): HTMLElement =>
      functions.materials(parentElement(e), material)
  },
  {
    name: 'Оборудование',
    entries: entries.equipments,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event, equipments: any): HTMLElement =>
      functions.equipments(parentElement(e), equipments)
  },
  {
    name: 'Компании',
    entries: entries.companies,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event, companies: ModelCompany[]): HTMLElement =>
      functions.providers(parentElement(e), companies)
  },
  {
    name: 'Пользователи',
    entries: entries.users,
    tableColumns: [{ title: 'Инициалы', data: 'initial' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Инструменты и оснастка',
    entries: entries.instrument,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event, instrument: ModelInstrument): HTMLElement =>
      functions.instrument(parentElement(e), instrument)
  },
  {
    name: 'Техника и Инвентарь',
    entries: entries.inventary,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event, inventary: ModelInventary) =>
      functions.inventary(parentElement(e), inventary)
  },
  {
    name: 'Задачи на отгрузку',
    entries: entries.shipments,
    tableColumns: [
      { title: 'Номер заказа', data: 'number_order' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Поставки',
    entries: entries.deliveries,
    tableColumns: [
      { title: 'Номер чека', data: 'number_check' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Задачи',
    entries: entries.issues,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Накладная',
    entries: entries.waybills,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  }
];
