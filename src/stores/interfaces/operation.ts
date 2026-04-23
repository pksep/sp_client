export interface IOperationVariable {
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
}
