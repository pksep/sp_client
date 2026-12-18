import type { IOperation } from './operation';

export type CycleStatus =
  | 'timeout'
  | 'idle'
  | 'running'
  | 'paused'
  | 'error'
  | 'completed';

export interface ICycleActionVariableOverride {
  variableId: number;
  value: number;
}

export interface ICycleAction {
  alternative?: boolean;
  timeoutBranch?: { actions: ICycleAction[]; target: string };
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

export interface CycleTest {
  id: number;
  name: string;
  description: string | null;
  passed: boolean;
}

export interface ICycle {
  id: number;
  name: string;
  description: string;
  isArchived?: boolean;
  isTest?: boolean;
  actions: ICycleAction[];
  stopActions: ICycleAction[];
  pauseActions: ICycleAction[];
}
