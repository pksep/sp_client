export type InputType = 'discrete' | 'fast-discrete' | 'universal';
export type FastMode = 'discrete' | 'pulses' | 'encoder';
export type UniversalMode = 'discrete' | 'analog';
export type PulseFront = 'rising' | 'falling';
export type IOType = 'input' | 'output';

export interface IInput {
  id: number;
  plcId: number | null;
  isSystem: boolean;
  name: string;
  systemNumber: number;
  description: string;
  inputType: InputType;
  inputTypeRegister: number | null;
  debounce: number;
  debounceRegister: number | null;
  fastMode: FastMode;
  universalMode: UniversalMode;
  workModeRegister: number | null;
  logicalZeroLevel: number | null;
  logicalZeroRegister: number | null;
  logicalOneLevel: number | null;
  logicalOneRegister: number | null;
  inputStateRegister: number | null;
  sensorType: number | null;
  sensorTypeRegister: number | null;
  filterTime: number | null;
  filterTimeRegister: number | null;
  measureLower: number | null;
  measureLowerRegister: number | null;
  measureUpper: number | null;
  measureUpperRegister: number | null;
  measuredValueRegister: number | null;
  pulseFront: PulseFront;
  pulseFrontRegister: number | null;
  pulseResetRegister: number | null;
  diagnosticsRegister: number | null;
  inversion: boolean;
}

export interface IInputCurrentValue {
  inputId: number;
  plcId: number | null;
  name: string;
  systemNumber: number;
  inputType: InputType;
  active: boolean | null;
  state: boolean | number | null;
  value: number | null;
  stateRegister: number | null;
  stateBitMask: number | null;
  inversion: boolean;
}

export interface IOutput {
  id: number;
  name: string;
  systemNumber: number;
  description: string;
  register: number | null;
}

export interface ICommonIORegister {
  id: number;
  ioType: IOType;
  inputOutputType: InputType | null;
  register: number;
}
