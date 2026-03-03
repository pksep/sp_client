import { TransitionProps } from 'vue';

export interface IShiftTransitionProps extends TransitionProps {
  typeShift?: 'left' | 'top' | 'right' | 'bottom';
}
