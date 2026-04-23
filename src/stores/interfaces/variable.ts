export type VariableFieldType = 'Number' | 'Float' | 'Boolean';
export type VariableUnit = 'none' | 'tons';
export type VariableTargetMechanism = 'none' | 'bath' | 'rod';

export interface IVariable {
  id: number;
  name: string;
  description: string;
  registerAddress: number;
  fieldType: VariableFieldType;
  unit: VariableUnit;
  minValue: number | null;
  maxValue: number | null;
  targetMechanism: VariableTargetMechanism;
}
