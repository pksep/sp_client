import serverApi from '@/utils/api/server-api';
import type {
  IVariable,
  VariableFieldType,
  VariableTargetMechanism,
  VariableUnit
} from '@/stores/interfaces/variable';

type ServerVariableMeasurementUnit = 'number' | 'flag' | 'tons';
type ServerVariableLoadTarget = 'bath' | 'rod';

export interface IServerVariable {
  id: number;
  name: string;
  description?: string | null;
  plcId?: number | null;
  registerAddress: number;
  registerCount?: number | null;
  measurementUnit?: ServerVariableMeasurementUnit | null;
  loadTarget?: ServerVariableLoadTarget | null;
  minValue?: number | null;
  maxValue?: number | null;
  sourceInputId?: number | null;
  bitMask?: number | null;
  isSystem?: boolean;
  continuousPolling?: boolean;
}

export interface IVariableValueResult {
  variableId: number;
  plcId: number | null;
  registerAddress: number;
  registerCount: number;
  value: number;
  rawValue?: number;
}

export interface VariableUsage {
  category: string;
  names: string[];
}

export interface RegisterConflict {
  id: number;
  name: string;
  registerAddress: number;
  registerCount: number;
}

export interface RegisterCheck {
  plcId: number | null;
  registerCount: number;
  conflicts: RegisterConflict[];
}

type ServerVariablePayload = {
  name: string;
  continuousPolling?: boolean;
  description?: string;
  plcId?: number | null;
  registerAddress: number;
  registerCount?: number;
  measurementUnit: ServerVariableMeasurementUnit;
  loadTarget?: ServerVariableLoadTarget;
  minValue?: number | null;
  maxValue?: number | null;
};

const fieldTypeByServerVariable = (
  variable: IServerVariable
): VariableFieldType => {
  if (variable.measurementUnit === 'flag') return 'Boolean';
  if (variable.registerCount === 2 || variable.measurementUnit === 'tons') {
    return 'Float';
  }
  return 'Number';
};

const unitByServerVariable = (variable: IServerVariable): VariableUnit => {
  if (variable.measurementUnit === 'tons') return 'tons';
  return 'none';
};

const targetMechanismByServerVariable = (
  variable: IServerVariable
): VariableTargetMechanism => {
  return variable.loadTarget ?? 'none';
};

export const mapServerVariable = (variable: IServerVariable): IVariable => ({
  id: variable.id,
  name: variable.name,
  description: variable.description ?? '',
  plcId: variable.plcId ?? null,
  registerAddress: variable.registerAddress,
  fieldType: fieldTypeByServerVariable(variable),
  unit: unitByServerVariable(variable),
  minValue: variable.minValue ?? null,
  maxValue: variable.maxValue ?? null,
  targetMechanism: targetMechanismByServerVariable(variable),
  sourceInputId: variable.sourceInputId ?? null,
  continuousPolling: variable.continuousPolling !== false,
  readOnly: Boolean(variable.isSystem || variable.sourceInputId != null)
});

const measurementUnitByVariable = (
  variable: Omit<IVariable, 'id'>
): ServerVariableMeasurementUnit => {
  if (variable.fieldType === 'Boolean') return 'flag';
  if (variable.unit === 'tons') return 'tons';
  return 'number';
};

const registerCountByVariable = (variable: Omit<IVariable, 'id'>): number => {
  if (variable.fieldType === 'Float' || variable.unit === 'tons') return 2;
  return 1;
};

export const mapVariablePayload = (
  variable: Omit<IVariable, 'id'>
): ServerVariablePayload => {
  const measurementUnit = measurementUnitByVariable(variable);
  const payload: ServerVariablePayload = {
    name: variable.name,
    continuousPolling: variable.continuousPolling,
    description: variable.description,
    ...(variable.plcId !== null ? { plcId: variable.plcId } : {}),
    registerAddress: variable.registerAddress,
    registerCount: registerCountByVariable(variable),
    measurementUnit,
    minValue: variable.fieldType === 'Boolean' ? null : variable.minValue,
    maxValue: variable.fieldType === 'Boolean' ? null : variable.maxValue
  };

  if (measurementUnit === 'tons' && variable.targetMechanism !== 'none') {
    payload.loadTarget = variable.targetMechanism;
  }

  return payload;
};

const useVariablesApi = () => {
  const fetchVariables = async (signal?: AbortSignal): Promise<IVariable[]> => {
    const res = await serverApi.get('/variables', {
      parsed: true,
      request: { signal }
    });
    return (res as IServerVariable[]).map(mapServerVariable);
  };

  const checkRegisters = async (
    variable: Omit<IVariable, 'id'>
  ): Promise<RegisterCheck> => {
    const result = await serverApi.post<RegisterCheck>(
      '/variables/register-conflicts',
      mapVariablePayload(variable),
      { parsed: true }
    );
    if (!result || typeof result !== 'object' || !('conflicts' in result) ||
      !Array.isArray(result.conflicts)) {
      throw new Error('Не удалось проверить занятость регистров');
    }

    return result;
  };

  const createVariable = async (
    variable: Omit<IVariable, 'id'>,
    confirmedConflicts?: RegisterConflict[]
  ): Promise<IVariable> => {
    const res = await serverApi.post(
      '/variables',
      { ...mapVariablePayload(variable), confirmedConflicts },
      {
        parsed: true
      }
    );
    return mapServerVariable(res as IServerVariable);
  };

  const updateVariable = async (
    id: number,
    variable: Omit<IVariable, 'id'>
  ): Promise<IVariable> => {
    const res = await serverApi.put(
      `/variables/${id}`,
      variable.sourceInputId != null
        ? { continuousPolling: variable.continuousPolling !== false }
        : mapVariablePayload(variable),
      { parsed: true }
    );
    return mapServerVariable(res as IServerVariable);
  };

  const deleteVariable = async (id: number): Promise<void> => {
    await serverApi.delete(`/variables/${id}`);
  };

  const fetchUsage = (id: number): Promise<VariableUsage[]> =>
    serverApi.get(`/variables/${id}/usage`, { parsed: true });

  const readVariableValue = async (
    id: number
  ): Promise<IVariableValueResult> => {
    return serverApi.get(`/variables/${id}/value`, { parsed: true });
  };

  const writeVariableValue = async (
    id: number,
    value: number
  ): Promise<IVariableValueResult> => {
    return (await serverApi.post(
      `/variables/${id}/value`,
      { value },
      { parsed: true }
    )) as IVariableValueResult;
  };

  return {
    fetchVariables,
    checkRegisters,
    createVariable,
    updateVariable,
    deleteVariable,
    fetchUsage,
    readVariableValue,
    writeVariableValue
  };
};

export default useVariablesApi;
