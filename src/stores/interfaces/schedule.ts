import type { IVariable } from '@/stores/interfaces/variable';

export type ScheduleType = 'linear' | 'step';

export interface IScheduleData {
  points?: Array<[number, number]>;
  [key: string]: unknown;
}

export interface ISchedule {
  id: number;
  name: string;
  description: string;
  type: ScheduleType;
  variableId?: number | null;
  data: IScheduleData;
  variable?: IVariable | null;
}

export type ISchedulePayload = Omit<ISchedule, 'id' | 'variable'>;
