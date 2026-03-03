export interface IBaseCropperProps {
  image: File | null;
  max?: number;
  min?: number;
  step?: number;
}

export interface IBaseCropperEmit {
  (e: 'unmount-scale', value: number): void;
}
