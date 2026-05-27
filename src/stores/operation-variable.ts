import { defineStore } from 'pinia';
import type { IOperation } from './interfaces/operation';
import type { IVariable } from './interfaces/variable';

const normalizeVariable = (
  variable: Omit<IVariable, 'id'>
): Omit<IVariable, 'id'> => {
  const normalized: Omit<IVariable, 'id'> = {
    ...variable,
    plcId: variable.plcId ?? null,
    fieldType: variable.fieldType ?? 'Number',
    unit: variable.unit ?? 'none',
    minValue: variable.minValue ?? null,
    maxValue: variable.maxValue ?? null,
    targetMechanism: variable.targetMechanism ?? 'none'
  };

  if (normalized.fieldType === 'Boolean') {
    normalized.unit = 'none';
    normalized.minValue = null;
    normalized.maxValue = null;
    normalized.targetMechanism = 'none';
    return normalized;
  }

  if (normalized.fieldType === 'Number') {
    normalized.minValue =
      normalized.minValue === null ? null : Math.round(normalized.minValue);
    normalized.maxValue =
      normalized.maxValue === null ? null : Math.round(normalized.maxValue);
  }

  if (normalized.unit !== 'tons') {
    normalized.targetMechanism = 'none';
  }

  if (
    normalized.minValue !== null &&
    normalized.maxValue !== null &&
    normalized.minValue > normalized.maxValue
  ) {
    normalized.maxValue = normalized.minValue;
  }

  return normalized;
};

interface OperationVariableState {
  _operations: IOperation[];
  _variables: IVariable[];
}

export const useOperationVariableStore = defineStore('operationVariable', {
  state: (): OperationVariableState => ({
    _operations: [],
    _variables: []
  }),

  getters: {
    allOperations: (state): IOperation[] => state._operations,
    allVariables: (state): IVariable[] => state._variables
  },

  actions: {
    // ─── Operations ────────────────────────────────────────────────────────
    setOperations(operations: IOperation[]): void {
      this._operations = operations.map(operation => ({
        ...operation,
        resultVariables: operation.resultVariables.map(variable => ({
          ...variable
        })),
        characteristicVariables: operation.characteristicVariables.map(
          variable => ({ ...variable })
        ),
        compareAssignments: operation.compareAssignments?.map(assignment => ({
          ...assignment
        })),
        waitAssignments: operation.waitAssignments?.map(assignment => ({
          ...assignment
        }))
      }));
    },

    upsertOperation(operation: IOperation): void {
      const index = this._operations.findIndex(
        item => item.id === operation.id
      );
      const normalizedOperation = {
        ...operation,
        resultVariables: operation.resultVariables.map(variable => ({
          ...variable
        })),
        characteristicVariables: operation.characteristicVariables.map(
          variable => ({ ...variable })
        ),
        compareAssignments: operation.compareAssignments?.map(assignment => ({
          ...assignment
        })),
        waitAssignments: operation.waitAssignments?.map(assignment => ({
          ...assignment
        }))
      };

      if (index === -1) {
        this._operations.unshift(normalizedOperation);
        return;
      }

      this._operations[index] = normalizedOperation;
    },

    addOperation(operation: Omit<IOperation, 'id'>): IOperation {
      const maxId = this._operations.reduce(
        (max, op) => Math.max(max, op.id),
        0
      );
      const newOp: IOperation = { ...operation, id: maxId + 1 };
      this._operations.push(newOp);
      return newOp;
    },

    updateOperation(
      id: number,
      data: Partial<Omit<IOperation, 'id'>>
    ): IOperation | null {
      const op = this._operations.find(o => o.id === id);
      if (!op) return null;
      Object.assign(op, data);
      return op;
    },

    deleteOperation(id: number): void {
      this._operations = this._operations.filter(op => op.id !== id);
    },

    getOperationById(id: number): IOperation | null {
      return this._operations.find(op => op.id === id) ?? null;
    },

    // ─── Variables ─────────────────────────────────────────────────────────
    setVariables(variables: IVariable[]): void {
      this._variables = variables.map(variable => ({
        id: variable.id,
        ...normalizeVariable(variable)
      }));
    },

    upsertVariable(variable: IVariable): void {
      const index = this._variables.findIndex(item => item.id === variable.id);
      const normalizedVariable = {
        id: variable.id,
        ...normalizeVariable(variable)
      };

      if (index === -1) {
        this._variables.unshift(normalizedVariable);
        return;
      }

      this._variables[index] = normalizedVariable;
    },

    addVariable(variable: Omit<IVariable, 'id'>): IVariable {
      const maxId = this._variables.reduce((max, v) => Math.max(max, v.id), 0);
      const newVar: IVariable = {
        ...normalizeVariable(variable),
        id: maxId + 1
      };
      this._variables.push(newVar);
      return newVar;
    },

    updateVariable(
      id: number,
      data: Partial<Omit<IVariable, 'id'>>
    ): IVariable | null {
      const v = this._variables.find(item => item.id === id);
      if (!v) return null;
      Object.assign(v, normalizeVariable({ ...v, ...data }));
      return v;
    },

    deleteVariable(id: number): void {
      this._variables = this._variables.filter(v => v.id !== id);
    },

    getVariableById(id: number): IVariable | null {
      return this._variables.find(v => v.id === id) ?? null;
    }
  }
});
