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

export const VARIABLE_UNIT_LABELS: Record<VariableUnit, string> = {
  none: '',
  mm: 'мм',
  cm: 'см',
  m: 'м',
  mmps: 'мм/с',
  mps: 'м/с',
  bar: 'бар',
  mpa: 'МПа',
  celsius: '°C',
  seconds: 'с',
  minutes: 'мин',
  percent: '%',
  lpm: 'л/мин',
  rpm: 'об/мин',
  tons: 'т'
};

export const getVariableUnitLabel = (unit?: VariableUnit | null): string =>
  unit ? VARIABLE_UNIT_LABELS[unit] : '';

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
  sourceInputId?: number | null;
  continuousPolling?: boolean;
  readOnly?: boolean;
}
