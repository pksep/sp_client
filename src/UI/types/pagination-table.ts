export type ParametrsType = {
  id: number;
  type: string;
};

export interface IBasePaginationTableNewEmits<T> {
  (e: 'unmount-set', model: T): void;
  (e: 'unmount-dbl-set', model: T): void;
}
