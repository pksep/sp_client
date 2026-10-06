export type InputType = 'discrete' | 'fast-discrete' | 'universal';
export type FastMode = 'discrete' | 'pulses' | 'encoder';
export type UniversalMode = 'discrete' | 'analog';
export type PulseFront = 'rising' | 'falling';
export type IOType = 'input' | 'output';

export interface IInput {
  id: number;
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
}

export interface IOutput {
  id: number;
  name: string;
  systemNumber: number;
  description: string;
  register: number | null;
}

export interface IPlcInput {
  id: number;
  plcId: number | null;
  isSystem: boolean;
  name: string;
  systemNumber: number;
  description: string;
  inputType: InputType;
  universalOperationMode: UniversalMode | null;
  sensorType: number | null;
  filterTimeConstant: number | null;
  measurementLowerBound: number | null;
  measurementUpperBound: number | null;
  logicZeroLevel: number | null;
  logicOneLevel: number | null;
  debounceTime: number | null;
  inversion: boolean;
  inversionRegister: number | null;
}

export interface IPlcInputCurrentValue {
  inputId: number;
  plcId: number | null;
  name: string;
  systemNumber: number;
  inputType: InputType;
  active: boolean | null;
  state: boolean | null;
  value: number | null;
  stateRegister: number | null;
  stateBitMask: number | null;
  inversion: boolean;
}

export interface IPlcInputUpdatePayload {
  name?: string;
  description?: string;
  debounceTime?: number;
  inversion?: boolean;
  universalOperationMode?: UniversalMode;
  sensorType?: number;
  filterTimeConstant?: number;
  measurementLowerBound?: number;
  measurementUpperBound?: number;
  logicZeroLevel?: number;
  logicOneLevel?: number;
}

export type PlcOutputType = 'discrete' | 'analog';
export type AnalogOutputSignalType =
  | 'disabled'
  | 'voltage_0_10'
  | 'current_4_20';

export interface IPlcOutput {
  id: number;
  plcId: number | null;
  isSystem: boolean;
  name: string;
  systemNumber: number;
  description: string;
  outputType: PlcOutputType;
  stateRegister: number | null;
  controlRegister: number | null;
  stateBitMask: number | null;
  safeState: number | null;
  safeStateRegister: number | null;
  signalType: AnalogOutputSignalType | null;
  signalTypeRegister: number | null;
  analogStateRegister: number | null;
  valueRegister: number | null;
}

export interface IPlcOutputCurrentValue {
  outputId: number;
  plcId: number | null;
  name: string;
  systemNumber: number;
  outputType: PlcOutputType;
  active: boolean | null;
  value: number | null;
  stateRegister: number | null;
  stateBitMask: number | null;
  valueRegister: number | null;
  status: number | null;
}

export interface IPlcOutputUpdatePayload {
  name?: string;
  description?: string;
  safeState?: number;
  signalType?: AnalogOutputSignalType;
}

export type IPlcOutputValuePayload = { state: boolean } | { value: number };

export interface ICommonIORegister {
  id: number;
  ioType: IOType;
  inputOutputType: InputType | null;
  register: number;
}
