export type VariableFieldType = 'Number' | 'Float' | 'Boolean';
export type VariableUnit =
  | 'none'
  | 'mm'
  | 'cm'
  | 'm'
  | 'mmps'
  | 'mps'
  | 'bar'
  | 'mpa'
  | 'celsius'
  | 'seconds'
  | 'minutes'
  | 'percent'
  | 'lpm'
  | 'rpm'
  | 'tons';
export type VariableTargetMechanism = 'none' | 'bath' | 'rod';

export interface IVariable {
  id: number;
  name: string;
  description: string;
  plcId: number | null;
  registerAddress: number;
  fieldType: VariableFieldType;
  unit: VariableUnit;
  minValue: number | null;
  maxValue: number | null;
  targetMechanism: VariableTargetMechanism;
}
