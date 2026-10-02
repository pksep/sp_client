import type { IOperation } from './operation';

export type CycleStatus = 'idle' | 'running' | 'paused' | 'error' | 'completed';

export interface ICycleActionVariableOverride {
  variableId: number;
  value: number;
}

export interface ICycleAction {
  id: number;
  title: string;
  description: string;
  duration: number;
  operationId?: number;
  cycleActionId?: string;
  variableValues?: ICycleActionVariableOverride[];
  operationSnapshot?: IOperation;
  isOperationOutdated?: boolean;
}

export interface ICycle {
  id: number;
  name: string;
  description: string;
  isArchived?: boolean;
  actions: ICycleAction[];
  stopActions: ICycleAction[];
  pauseActions: ICycleAction[];
}
