export interface IOperationVariable {
  id?: number;
  variableId?: number;
  name: string;
  description: string;
  registerAddress: number;
  value: number;
  editable: boolean;
  compareValueSource?: OperationValueCondition;
  compareOperator?: OperationCompareOperator | null;
  compareRightVariableId?: number | null;
  compareRightVariableName?: string;
  compareRightValue?: number | null;
  comparePollIntervalMs?: number | null;
  sortOrder?: number | null;
  fieldType?: 'Number' | 'Float' | 'Boolean';
  readOnly?: boolean;
}

export type CycleLoopTrigger =
  | { type: 'repeat'; count: number }
  | { type: 'variable' };

export interface IOperation {
  id: number;
  emergencyAfterSeconds?: number | null;
  name: string;
  description: string;
  resultVariables: IOperationVariable[];
  characteristicVariables: IOperationVariable[];
  compareAssignments?: IOperationCompareAssignment[];
  waitAssignments?: IOperationWaitAssignment[];
  loop?: CycleLoopTrigger;
}

export interface IOperationCompareAssignment {
  stepType: 'compare';
  compareLeftVariableId?: number | null;
  compareOperator?: OperationCompareOperator | null;
  compareRightVariableId?: number | null;
  compareRightVariableName?: string;
  compareRightValue?: number | null;
  comparePollIntervalMs?: number | null;
  sortOrder?: number | null;
}

export interface IOperationWaitAssignment {
  stepType: 'wait';
  waitMs: number;
  sortOrder?: number | null;
}

export type OperationCompareOperator =
  | 'eq'
  | 'flag_eq'
  | 'reached'
  | 'ne'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte';

export type OperationValueCondition =
  | 'compare-number'
  | 'compare-variable'
  | 'wait-flag'
  | 'write';
