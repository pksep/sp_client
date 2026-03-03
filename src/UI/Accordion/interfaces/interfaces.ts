import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import { IDataTestidProp } from '@/utils/types/types';

export interface BadAccordionProps extends IDataTestidProp {
  open?: boolean;
  title: string;
  type?: AccordionTypeEnum;
}

export interface IAccordionEmit {
  (e: 'unmount-toggle', isOpen: boolean): void;
}
