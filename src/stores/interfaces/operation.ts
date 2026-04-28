export interface IOperationVariable {
  id?: number;
  variableId?: number;
  name: string;
  description: string;
  registerAddress: number;
  value: number;
  editable: boolean;
}

export interface IOperation {
  id: number;
  name: string;
  description: string;
  resultVariables: IOperationVariable[];
  characteristicVariables: IOperationVariable[];
  compareAssignments?: IOperationCompareAssignment[];
}

export interface IOperationCompareAssignment {
  stepType: 'compare';
  compareLeftVariableId?: number | null;
  compareOperator?: string | null;
  compareRightVariableId?: number | null;
  compareRightValue?: number | null;
  comparePollIntervalMs?: number | null;
  sortOrder?: number | null;
}
