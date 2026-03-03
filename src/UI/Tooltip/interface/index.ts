import { IDataTestidProp } from '@/utils/types/types';

export interface IBaseTooltipProps extends IDataTestidProp {
  isTeleport?: boolean;
  translateCss?: {
    x?: string;
    y?: string;
  };
}

export type IBaseTooltipStyles =
  | '--tooltip-top'
  | '--tooltip-left'
  | '--tooltip-height'
  | '--tooltip-translate-x'
  | '--tooltip-translate-y';

export interface IBaseTooltipState {
  isShow: boolean;
  isMouseEnter: boolean;
  isMouseHintEnter: boolean;
  isMouseDownOnHint: boolean;
  timeout: {
    enter: ReturnType<typeof setTimeout> | null;
    leave: ReturnType<typeof setTimeout> | null;
  };
  element: HTMLElement | null;
}
