export interface ISectionTable<T> {
  id: number;
  title?: string;
  values: T[];
}

export interface ISectionTableRow {
  colspan: number;
}
