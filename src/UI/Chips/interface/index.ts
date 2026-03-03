export interface IChipProps<T> {
  name: string;
  type?: 'radio' | 'checkbox';
  variant?: 'default' | 'danger';
  value: T;
  disabled?: boolean;
}
