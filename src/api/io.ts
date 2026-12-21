import { useFactorySettingsApi } from '@/api/factory-settings';
import type {
  FastMode,
  ICommonIORegister,
  IInput,
  IOutput,
  IPlcInput,
  IPlcInputCurrentValue,
  IPlcInputUpdatePayload,
  IPlcOutput,
  IPlcOutputCurrentValue,
  IPlcOutputUpdatePayload,
  IPlcOutputValuePayload,
  InputType,
  AnalogOutputSignalType,
  PlcOutputType,
  PulseFront,
  UniversalMode
} from '@/stores/interfaces/io';

type ServerInputType = 'discrete' | 'fast_discrete' | 'universal';
type ServerFastMode = 'discrete' | 'pulse_count' | 'encoder';
type ServerUniversalMode = 'discrete' | 'analog';
type ServerPulseFront = 'rising' | 'falling';
type ServerIOType = 'input' | 'output';
type ServerOutputType = PlcOutputType;
type ServerAnalogOutputSignalType = AnalogOutputSignalType;

interface IPaginationResponse<T> {
  rows: T[];
  count: number;
}

interface IServerInput {
  id: number;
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
}

interface IServerOutput {
  id: number;
  name: string;
  systemNumber: number;
  description?: string | null;
  register?: number | null;
}

interface IServerPlcInput {
  id: number;
  plcId?: number | null;
  isSystem?: boolean;
  name: string;
  systemNumber: number;
  description?: string | null;
  inputType: ServerInputType;
  universalOperationMode?: ServerUniversalMode | null;
  sensorType?: string | null;
  filterTimeConstant?: number | null;
  measurementLowerBound?: number | null;
  measurementUpperBound?: number | null;
  logicZeroLevel?: number | null;
  logicOneLevel?: number | null;
  debounceTime?: number | null;
  inversion?: boolean | null;
  inversionRegister?: number | null;
}

interface IServerPlcInputCurrentValue {
  inputId: number;
  plcId?: number | null;
  name: string;
  systemNumber: number;
  inputType: ServerInputType;
  active?: boolean | null;
  state?: boolean | null;
  value?: number | null;
  stateRegister?: number | null;
  stateBitMask?: number | null;
  inversion?: boolean | null;
}

interface IServerPlcOutput {
  id: number;
  plcId?: number | null;
  isSystem?: boolean;
  name: string;
  systemNumber: number;
  description?: string | null;
  outputType: ServerOutputType;
  stateRegister?: number | null;
  controlRegister?: number | null;
  stateBitMask?: number | null;
  safeState?: number | null;
  safeStateRegister?: number | null;
  signalType?: ServerAnalogOutputSignalType | null;
  signalTypeRegister?: number | null;
  analogStateRegister?: number | null;
  valueRegister?: number | null;
}

interface IServerPlcOutputCurrentValue {
  outputId: number;
  plcId?: number | null;
  name: string;
  systemNumber: number;
  outputType: ServerOutputType;
  active?: boolean | null;
  value?: number | null;
  stateRegister?: number | null;
  stateBitMask?: number | null;
  valueRegister?: number | null;
  status?: number | null;
}

interface IServerCommonIORegister {
  id: number;
  ioType: ServerIOType;
  inputOutputType?: ServerInputType | null;
  register: number;
}

type ServerInputPayload = Omit<IServerInput, 'id'>;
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

const serverFastModeByClient = (mode: FastMode): ServerFastMode => {
  if (mode === 'pulses') return 'pulse_count';
  return mode;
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
  sensorType: input.sensorType ? Number(input.sensorType) : null,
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
  diagnosticsRegister: input.diagnosticsRegister ?? null
});

export const mapInputPayload = (
  input: Omit<IInput, 'id'>
): ServerInputPayload => ({
  name: input.name,
  systemNumber: input.systemNumber,
  description: input.description,
  inputType: serverInputTypeByClient(input.inputType),
  inputTypeRegister: input.inputTypeRegister,
  debounceTime: input.debounce,
  debounceTimeRegister: input.debounceRegister,
  fastDiscreteOperationMode: serverFastModeByClient(input.fastMode),
  fastDiscreteOperationModeRegister: input.workModeRegister,
  pulseCaptureEdge: input.pulseFront,
  pulseCaptureEdgeRegister: input.pulseFrontRegister,
  pulseCounterResetRegister: input.pulseResetRegister,
  diagnosticsRegister: input.diagnosticsRegister,
  logicZeroLevel: input.logicalZeroLevel,
  logicZeroLevelRegister: input.logicalZeroRegister,
  logicOneLevel: input.logicalOneLevel,
  logicOneLevelRegister: input.logicalOneRegister,
  inputStateRegister: input.inputStateRegister,
  universalOperationMode: input.universalMode,
  universalOperationModeRegister: input.workModeRegister,
  sensorType: input.sensorType === null ? null : String(input.sensorType),
  filterTimeConstant: input.filterTime,
  filterTimeConstantRegister: input.filterTimeRegister,
  measurementLowerBound: input.measureLower,
  measurementLowerBoundRegister: input.measureLowerRegister,
  measurementUpperBound: input.measureUpper,
  measurementUpperBoundRegister: input.measureUpperRegister,
  measuredValueRegister: input.measuredValueRegister
});

export const mapServerOutput = (output: IServerOutput): IOutput => ({
  id: output.id,
  name: output.name,
  systemNumber: output.systemNumber,
  description: output.description ?? '',
  register: output.register ?? null
});

export const mapServerPlcInput = (input: IServerPlcInput): IPlcInput => ({
  id: input.id,
  plcId: input.plcId ?? null,
  isSystem: input.isSystem ?? false,
  name: input.name,
  systemNumber: input.systemNumber,
  description: input.description ?? '',
  inputType: inputTypeByServer(input.inputType),
  universalOperationMode: input.universalOperationMode
    ? universalModeByServer(input.universalOperationMode)
    : null,
  sensorType: input.sensorType == null ? null : Number(input.sensorType),
  filterTimeConstant: input.filterTimeConstant ?? null,
  measurementLowerBound: input.measurementLowerBound ?? null,
  measurementUpperBound: input.measurementUpperBound ?? null,
  logicZeroLevel: input.logicZeroLevel ?? null,
  logicOneLevel: input.logicOneLevel ?? null,
  debounceTime: input.debounceTime ?? null,
  inversion: input.inversion ?? false,
  inversionRegister: input.inversionRegister ?? null
});

export const mapServerPlcInputCurrentValue = (
  input: IServerPlcInputCurrentValue
): IPlcInputCurrentValue => ({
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

export const mapServerPlcOutput = (output: IServerPlcOutput): IPlcOutput => ({
  id: output.id,
  plcId: output.plcId ?? null,
  isSystem: output.isSystem ?? false,
  name: output.name,
  systemNumber: output.systemNumber,
  description: output.description ?? '',
  outputType: output.outputType,
  stateRegister: output.stateRegister ?? null,
  controlRegister: output.controlRegister ?? null,
  stateBitMask: output.stateBitMask ?? null,
  safeState: output.safeState ?? null,
  safeStateRegister: output.safeStateRegister ?? null,
  signalType: output.signalType ?? null,
  signalTypeRegister: output.signalTypeRegister ?? null,
  analogStateRegister: output.analogStateRegister ?? null,
  valueRegister: output.valueRegister ?? null
});

export const mapServerPlcOutputCurrentValue = (
  output: IServerPlcOutputCurrentValue
): IPlcOutputCurrentValue => ({
  outputId: output.outputId,
  plcId: output.plcId ?? null,
  name: output.name,
  systemNumber: output.systemNumber,
  outputType: output.outputType,
  active: output.active ?? null,
  value: output.value ?? null,
  stateRegister: output.stateRegister ?? null,
  stateBitMask: output.stateBitMask ?? null,
  valueRegister: output.valueRegister ?? null,
  status: output.status ?? null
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
  const serverApi = useFactorySettingsApi();

  const fetchInputs = async (): Promise<IInput[]> => {
    const res = await serverApi.get('/inputs?page=1&limit=1000', {
      parsed: true
    });
    return paginationRows(res as IPaginationResponse<IServerInput>).map(
      mapServerInput
    );
  };

  const createInput = async (input: Omit<IInput, 'id'>): Promise<IInput> => {
    const res = await serverApi.post('/inputs', mapInputPayload(input), {
      parsed: true
    });
    return mapServerInput(res as IServerInput);
  };

  const updateInput = async (input: IInput): Promise<IInput> => {
    const res = await serverApi.put(
      '/inputs',
      {
        id: input.id,
        ...mapInputPayload(input)
      },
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

  const fetchPlcOutputs = async (plcId: number): Promise<IPlcOutput[]> => {
    const outputs: IPlcOutput[] = [];
    for (let page = 1; ; page++) {
      const result = await serverApi.get<
        IPaginationResponse<IServerPlcOutput> | IServerPlcOutput[]
      >(`/plcs/${plcId}/outputs?page=${page}&limit=100`, { parsed: true });
      if (
        !Array.isArray(result) &&
        (typeof result !== 'object' ||
          !('rows' in result) ||
          !Array.isArray(result.rows) ||
          !Number.isFinite(result.count))
      ) {
        throw new Error('Не удалось прочитать список выходов контроллера');
      }

      const rows = paginationRows(result);
      outputs.push(...rows.map(mapServerPlcOutput));
      if (
        Array.isArray(result) ||
        !rows.length ||
        outputs.length >= result.count
      )
        return outputs;
    }
  };

  const fetchPlcInputs = async (plcId: number): Promise<IPlcInput[]> => {
    const res = await serverApi.get(`/plcs/${plcId}/inputs?page=1&limit=100`, {
      parsed: true
    });
    return paginationRows(res as IPaginationResponse<IServerPlcInput>).map(
      mapServerPlcInput
    );
  };

  const fetchPlcInputValues = async (
    plcId: number
  ): Promise<IPlcInputCurrentValue[]> => {
    const res = await serverApi.get(`/plcs/${plcId}/inputs/values`, {
      parsed: true
    });
    return (res as IServerPlcInputCurrentValue[]).map(
      mapServerPlcInputCurrentValue
    );
  };

  const updatePlcInput = async (
    plcId: number,
    inputId: number,
    payload: IPlcInputUpdatePayload
  ): Promise<IPlcInput> => {
    const serverPayload = {
      id: inputId,
      ...payload,
      ...(payload.sensorType !== undefined
        ? { sensorType: String(payload.sensorType) }
        : {})
    };
    const res = await serverApi.patch(
      `/plcs/${plcId}/inputs/${inputId}`,
      serverPayload,
      { parsed: true }
    );
    return mapServerPlcInput(res as IServerPlcInput);
  };

  const fetchPlcOutputValues = async (
    plcId: number
  ): Promise<IPlcOutputCurrentValue[]> => {
    const res = await serverApi.get(`/plcs/${plcId}/outputs/values`, {
      parsed: true
    });
    return (res as IServerPlcOutputCurrentValue[]).map(
      mapServerPlcOutputCurrentValue
    );
  };

  const updatePlcOutput = async (
    plcId: number,
    outputId: number,
    payload: IPlcOutputUpdatePayload
  ): Promise<IPlcOutput> => {
    const res = await serverApi.patch(
      `/plcs/${plcId}/outputs/${outputId}`,
      payload,
      { parsed: true }
    );
    return mapServerPlcOutput(res as IServerPlcOutput);
  };

  const setPlcOutputValue = async (
    plcId: number,
    outputId: number,
    payload: IPlcOutputValuePayload
  ): Promise<void> => {
    await serverApi.put(`/plcs/${plcId}/outputs/${outputId}/value`, payload);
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
    createInput,
    updateInput,
    fetchOutputs,
    createOutput,
    updateOutput,
    fetchPlcInputs,
    fetchPlcInputValues,
    updatePlcInput,
    fetchPlcOutputs,
    fetchPlcOutputValues,
    updatePlcOutput,
    setPlcOutputValue,
    fetchCommonIORegisters,
    createCommonIORegister,
    updateCommonIORegister
  };
};

export default useIOApi;
