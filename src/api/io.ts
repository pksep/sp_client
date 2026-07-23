import serverApi from '@/utils/api/server-api';
import type {
  FastMode,
  ICommonIORegister,
  IInput,
  IInputCurrentValue,
  IOutput,
  InputType,
  PulseFront,
  UniversalMode
} from '@/stores/interfaces/io';

type ServerInputType = 'discrete' | 'fast_discrete' | 'universal';
type ServerFastMode = 'discrete' | 'pulse_count' | 'encoder';
type ServerUniversalMode = 'discrete' | 'analog';
type ServerPulseFront = 'rising' | 'falling';
type ServerIOType = 'input' | 'output';

interface IPaginationResponse<T> {
  rows: T[];
  count: number;
}

interface IServerInput {
  id: number;
  plcId?: number | null;
  isSystem?: boolean;
  name: string;
  systemNumber: number;
  description?: string | null;
  inputType?: ServerInputType | null;
  inputTypeRegister?: number | null;
  debounceTime?: number | null;
  debounceTimeRegister?: number | null;
  fastDiscreteOperationMode?: ServerFastMode | null;
  fastDiscreteOperationModeRegister?: number | null;
  pulseCaptureEdge?: ServerPulseFront | null;
  pulseCaptureEdgeRegister?: number | null;
  pulseCounterResetRegister?: number | null;
  diagnosticsRegister?: number | null;
  logicZeroLevel?: number | null;
  logicZeroLevelRegister?: number | null;
  logicOneLevel?: number | null;
  logicOneLevelRegister?: number | null;
  inputStateRegister?: number | null;
  universalOperationMode?: ServerUniversalMode | null;
  universalOperationModeRegister?: number | null;
  sensorType?: string | null;
  filterTimeConstant?: number | null;
  filterTimeConstantRegister?: number | null;
  measurementLowerBound?: number | null;
  measurementLowerBoundRegister?: number | null;
  measurementUpperBound?: number | null;
  measurementUpperBoundRegister?: number | null;
  measuredValueRegister?: number | null;
  inversion?: boolean;
}

interface IServerInputCurrentValue {
  inputId: number;
  plcId?: number | null;
  name: string;
  systemNumber: number;
  inputType: ServerInputType;
  active?: boolean | null;
  state?: boolean | number | null;
  value?: number | null;
  stateRegister?: number | null;
  stateBitMask?: number | null;
  inversion?: boolean;
}

interface IServerOutput {
  id: number;
  name: string;
  systemNumber: number;
  description?: string | null;
  register?: number | null;
}

interface IServerCommonIORegister {
  id: number;
  ioType: ServerIOType;
  inputOutputType?: ServerInputType | null;
  register: number;
}

interface ServerInputUpdatePayload {
  name: string;
  description: string;
  debounceTime: number;
  inversion: boolean;
}
type ServerOutputPayload = Omit<IServerOutput, 'id'>;
type ServerCommonIORegisterPayload = Omit<IServerCommonIORegister, 'id'>;

const inputTypeByServer = (type?: ServerInputType | null): InputType => {
  if (type === 'fast_discrete') return 'fast-discrete';
  if (type === 'universal') return 'universal';
  return 'discrete';
};

const serverInputTypeByClient = (type: InputType): ServerInputType => {
  if (type === 'fast-discrete') return 'fast_discrete';
  return type;
};

const fastModeByServer = (mode?: ServerFastMode | null): FastMode => {
  if (mode === 'pulse_count') return 'pulses';
  if (mode === 'encoder') return 'encoder';
  return 'discrete';
};

const universalModeByServer = (
  mode?: ServerUniversalMode | null
): UniversalMode => {
  if (mode === 'analog') return 'analog';
  return 'discrete';
};

const pulseFrontByServer = (
  pulseFront?: ServerPulseFront | null
): PulseFront => {
  if (pulseFront === 'falling') return 'falling';
  return 'rising';
};

export const mapServerInput = (input: IServerInput): IInput => ({
  id: input.id,
  plcId: input.plcId ?? null,
  isSystem: input.isSystem ?? false,
  name: input.name,
  systemNumber: input.systemNumber,
  description: input.description ?? '',
  inputType: inputTypeByServer(input.inputType),
  inputTypeRegister: input.inputTypeRegister ?? null,
  debounce: input.debounceTime ?? 20,
  debounceRegister: input.debounceTimeRegister ?? null,
  fastMode: fastModeByServer(input.fastDiscreteOperationMode),
  universalMode: universalModeByServer(input.universalOperationMode),
  workModeRegister:
    input.inputType === 'universal'
      ? input.universalOperationModeRegister ?? null
      : input.fastDiscreteOperationModeRegister ?? null,
  logicalZeroLevel: input.logicZeroLevel ?? null,
  logicalZeroRegister: input.logicZeroLevelRegister ?? null,
  logicalOneLevel: input.logicOneLevel ?? null,
  logicalOneRegister: input.logicOneLevelRegister ?? null,
  inputStateRegister: input.inputStateRegister ?? null,
  sensorType:
    input.sensorType === null || input.sensorType === undefined
      ? null
      : Number(input.sensorType),
  sensorTypeRegister: null,
  filterTime: input.filterTimeConstant ?? null,
  filterTimeRegister: input.filterTimeConstantRegister ?? null,
  measureLower: input.measurementLowerBound ?? null,
  measureLowerRegister: input.measurementLowerBoundRegister ?? null,
  measureUpper: input.measurementUpperBound ?? null,
  measureUpperRegister: input.measurementUpperBoundRegister ?? null,
  measuredValueRegister: input.measuredValueRegister ?? null,
  pulseFront: pulseFrontByServer(input.pulseCaptureEdge),
  pulseFrontRegister: input.pulseCaptureEdgeRegister ?? null,
  pulseResetRegister: input.pulseCounterResetRegister ?? null,
  diagnosticsRegister: input.diagnosticsRegister ?? null,
  inversion: input.inversion ?? false
});

export const mapInputUpdatePayload = (
  input: IInput
): ServerInputUpdatePayload => ({
  name: input.name.trim(),
  description: input.description,
  debounceTime: input.debounce,
  inversion: input.inversion
});

export const mapServerInputCurrentValue = (
  input: IServerInputCurrentValue
): IInputCurrentValue => ({
  inputId: input.inputId,
  plcId: input.plcId ?? null,
  name: input.name,
  systemNumber: input.systemNumber,
  inputType: inputTypeByServer(input.inputType),
  active: input.active ?? null,
  state: input.state ?? null,
  value: input.value ?? null,
  stateRegister: input.stateRegister ?? null,
  stateBitMask: input.stateBitMask ?? null,
  inversion: input.inversion ?? false
});

export const mapServerOutput = (output: IServerOutput): IOutput => ({
  id: output.id,
  name: output.name,
  systemNumber: output.systemNumber,
  description: output.description ?? '',
  register: output.register ?? null
});

export const mapOutputPayload = (
  output: Omit<IOutput, 'id'>
): ServerOutputPayload => ({
  name: output.name,
  systemNumber: output.systemNumber,
  description: output.description,
  register: output.register ?? 0
});

export const mapServerCommonIORegister = (
  commonRegister: IServerCommonIORegister
): ICommonIORegister => ({
  id: commonRegister.id,
  ioType: commonRegister.ioType,
  inputOutputType: commonRegister.inputOutputType
    ? inputTypeByServer(commonRegister.inputOutputType)
    : null,
  register: commonRegister.register
});

export const mapCommonIORegisterPayload = (
  commonRegister: Omit<ICommonIORegister, 'id'>
): ServerCommonIORegisterPayload => ({
  ioType: commonRegister.ioType,
  inputOutputType: commonRegister.inputOutputType
    ? serverInputTypeByClient(commonRegister.inputOutputType)
    : null,
  register: commonRegister.register
});

const paginationRows = <T>(response: IPaginationResponse<T> | T[]): T[] => {
  return Array.isArray(response) ? response : response.rows;
};

const useIOApi = () => {
  const fetchInputs = async (plcId: number): Promise<IInput[]> => {
    const res = await serverApi.get(`/plcs/${plcId}/inputs?page=1&limit=1000`, {
      parsed: true
    });
    return paginationRows(res as IPaginationResponse<IServerInput>).map(
      mapServerInput
    );
  };

  const fetchInputValues = async (
    plcId: number
  ): Promise<IInputCurrentValue[]> => {
    const res = await serverApi.get(`/plcs/${plcId}/inputs/values`, {
      parsed: true
    });
    return (res as IServerInputCurrentValue[]).map(mapServerInputCurrentValue);
  };

  const updateInput = async (input: IInput): Promise<IInput> => {
    if (input.plcId === null) {
      throw new Error('Для входа не указан ПЛК');
    }

    const res = await serverApi.patch(
      `/plcs/${input.plcId}/inputs/${input.id}`,
      mapInputUpdatePayload(input),
      { parsed: true }
    );
    return mapServerInput(res as IServerInput);
  };

  const fetchOutputs = async (): Promise<IOutput[]> => {
    const res = await serverApi.get('/outputs?page=1&limit=1000', {
      parsed: true
    });
    return paginationRows(res as IPaginationResponse<IServerOutput>).map(
      mapServerOutput
    );
  };

  const createOutput = async (
    output: Omit<IOutput, 'id'>
  ): Promise<IOutput> => {
    const res = await serverApi.post('/outputs', mapOutputPayload(output), {
      parsed: true
    });
    return mapServerOutput(res as IServerOutput);
  };

  const updateOutput = async (output: IOutput): Promise<IOutput> => {
    const res = await serverApi.put(
      '/outputs',
      {
        id: output.id,
        ...mapOutputPayload(output)
      },
      { parsed: true }
    );
    return mapServerOutput(res as IServerOutput);
  };

  const fetchCommonIORegisters = async (): Promise<ICommonIORegister[]> => {
    const res = await serverApi.get('/common-io-registers?page=1&limit=1000', {
      parsed: true
    });
    return paginationRows(
      res as IPaginationResponse<IServerCommonIORegister>
    ).map(mapServerCommonIORegister);
  };

  const createCommonIORegister = async (
    commonRegister: Omit<ICommonIORegister, 'id'>
  ): Promise<ICommonIORegister> => {
    const res = await serverApi.post(
      '/common-io-registers',
      mapCommonIORegisterPayload(commonRegister),
      { parsed: true }
    );
    return mapServerCommonIORegister(res as IServerCommonIORegister);
  };

  const updateCommonIORegister = async (
    commonRegister: ICommonIORegister
  ): Promise<ICommonIORegister> => {
    const res = await serverApi.put(
      '/common-io-registers',
      {
        id: commonRegister.id,
        ...mapCommonIORegisterPayload(commonRegister)
      },
      { parsed: true }
    );
    return mapServerCommonIORegister(res as IServerCommonIORegister);
  };

  return {
    fetchInputs,
    fetchInputValues,
    updateInput,
    fetchOutputs,
    createOutput,
    updateOutput,
    fetchCommonIORegisters,
    createCommonIORegister,
    updateCommonIORegister
  };
};

export default useIOApi;
