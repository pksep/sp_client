import serverApi from '@/utils/api/server-api';

export interface ManualModeBlockLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  i?: string;
}

export interface ManualModeBlockVariableBinding {
  variableId: number;
  label?: string;
  defaultValue?: number;
}

export type ManualModeButtonMode = 'cycle' | 'operation' | 'writeVariable';

export interface ManualModeBlockButtonBinding {
  id: string;
  label: string;
  color?: string;
  textColor?: string;
  mode?: ManualModeButtonMode;
  cycleId?: number;
  operationId?: number;
  variableId?: number;
  value?: number;
  variableIds: number[];
}

export type ManualModeControlType =
  | 'numberInput'
  | 'watchValue'
  | 'booleanIndicator'
  | 'button'
  | 'toggle'
  | 'heading';

export type ManualModeToggleMode =
  | 'twoCycles'
  | 'singleCycle'
  | 'operation'
  | 'writeVariable';

export type ManualModeSystemBinding =
  | 'support.enabled'
  | 'support.maxPressure'
  | 'support.minPressure'
  | 'settings.maxPressure'
  | 'settings.maxForce'
  | 'air.networkPressure'
  | 'air.pistonPressure'
  | 'air.rodPressure'
  | 'air.calculatedPressure'
  | 'air.setPressure'
  | 'air.quickSettings'
  | 'control.currentTime'
  | 'control.onlineStatus'
  | 'control.hydraulicPressure'
  | 'control.pressureChangeSpeed'
  | 'control.stop'
  | 'hydraulic.enabled'
  | 'bath.down'
  | 'bath.up'
  | 'rod.down'
  | 'rod.up'
  | 'alarm.time'
  | 'alarm.enabled'
  | 'alarm.soundEnabled'
  | 'timer.time'
  | 'timer.enabled'
  | 'timer.soundEnabled';

interface ManualModeControlBase {
  id: string;
  type: ManualModeControlType;
  label: string;
  span?: 1 | 2;
  styleId?: number;
  systemBinding?: ManualModeSystemBinding;
}

export interface ManualModeNumberInputControl extends ManualModeControlBase {
  type: 'numberInput';
  variableId?: number;
  showUnit?: boolean;
  defaultValue?: number;
  min?: number;
  max?: number;
}

export interface ManualModeWatchValueControl extends ManualModeControlBase {
  type: 'watchValue';
  variableId?: number;
  showUnit?: boolean;
  defaultValue?: number;
}

export interface ManualModeBooleanIndicatorControl
  extends ManualModeControlBase {
  type: 'booleanIndicator';
  variableId?: number;
  defaultValue?: boolean;
  text?: string;
}

export interface ManualModeButtonControl extends ManualModeControlBase {
  type: 'button';
  color?: string;
  textColor?: string;
  mode?: ManualModeButtonMode;
  cycleId?: number;
  operationId?: number;
  variableId?: number;
  value?: number;
  variableIds?: number[];
  delayBefore?: number;
  delayAfter?: number;
  valueAfterDelay?: number;
}

export interface ManualModeToggleControl extends ManualModeControlBase {
  type: 'toggle';
  mode?: ManualModeToggleMode;
  variableIds?: number[];
  cycleId?: number;
  onCycleId?: number;
  offCycleId?: number;
  onOperationId?: number;
  offOperationId?: number;
  variableId?: number;
  onValue?: number;
  offValue?: number;
  defaultValue?: boolean;
}

export interface ManualModeHeadingControl extends ManualModeControlBase {
  type: 'heading';
  span: 1 | 2;
}

export type ManualModeControl =
  | ManualModeNumberInputControl
  | ManualModeWatchValueControl
  | ManualModeBooleanIndicatorControl
  | ManualModeButtonControl
  | ManualModeToggleControl
  | ManualModeHeadingControl;

export interface ManualModeBlock {
  id: number;
  configurationId: number;
  name: string;
  description?: string | null;
  inputVariables: ManualModeBlockVariableBinding[];
  watchVariableIds: number[];
  buttons: ManualModeBlockButtonBinding[];
  layout?: ManualModeBlockLayout | null;
  controls: ManualModeControl[];
}

export interface ManualModeControlStyle {
  id: number;
  name: string;
  css: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ManualModeControlStylePayload {
  name: string;
  css: string;
}

export interface ManualModeBlockPayload {
  configurationId?: number;
  name: string;
  description?: string | null;
  layout?: ManualModeBlockLayout | null;
  controls?: ManualModeControl[];
  inputVariables?: ManualModeBlockVariableBinding[];
  watchVariableIds?: number[];
  buttons?: ManualModeBlockButtonBinding[];
}

export interface ManualModeConfiguration {
  id: number;
  name: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ManualModeConfigurationPayload {
  name: string;
  description?: string;
  sourceConfigurationId?: number;
}

export interface ManualModeBlockStateValue {
  variableId: number;
  registerAddress: number;
  registerCount: number;
  value: number;
}

export interface ManualModeBlockState {
  blockId: number;
  values: ManualModeBlockStateValue[];
  timestamp: string;
}

export interface ManualModeControlValuePayload {
  variableId: number;
  value: number;
}

const fallbackControlsFromLegacy = (
  block: Omit<ManualModeBlock, 'controls'>
): ManualModeControl[] => [
  ...(block.inputVariables ?? []).map(
    (variable): ManualModeNumberInputControl => ({
      id: `input-${variable.variableId}`,
      type: 'numberInput',
      label: variable.label || `Переменная ${variable.variableId}`,
      variableId: variable.variableId,
      defaultValue: variable.defaultValue
    })
  ),
  ...(block.watchVariableIds ?? []).map(
    (variableId): ManualModeWatchValueControl => ({
      id: `watch-${variableId}`,
      type: 'watchValue',
      label: `Переменная ${variableId}`,
      variableId
    })
  ),
  ...(block.buttons ?? []).map(
    (button): ManualModeButtonControl => ({
      id: button.id,
      type: 'button',
      label: button.label,
      color: button.color,
      textColor: button.textColor,
      mode: button.mode ?? 'cycle',
      cycleId: button.cycleId,
      operationId: button.operationId,
      variableId: button.variableId,
      value: button.value,
      variableIds: button.variableIds
    })
  )
];

const normalizeControlSpan = (span?: number): 1 | 2 | undefined =>
  span === 1 || span === 2 ? span : undefined;

const normalizeControl = (control: ManualModeControl): ManualModeControl => {
  const span = normalizeControlSpan(control.span);

  if (control.type === 'heading') {
    return {
      ...control,
      span: span ?? 2
    };
  }

  if (control.type === 'button') {
    return {
      ...control,
      mode: control.mode ?? 'cycle',
      ...(span ? { span } : {})
    };
  }

  if (control.type !== 'toggle') {
    return span ? { ...control, span } : control;
  }

  return {
    ...control,
    span: span ?? 2
  };
};

type ManualModeBlockResponse = Pick<ManualModeBlock, 'id' | 'name'> &
  Partial<Omit<ManualModeBlock, 'id' | 'name'>>;

const normalizeBlock = (block: ManualModeBlockResponse): ManualModeBlock => ({
  id: block.id,
  configurationId: block.configurationId ?? 0,
  name: block.name,
  description: block.description ?? null,
  inputVariables: block.inputVariables ?? [],
  watchVariableIds: block.watchVariableIds ?? [],
  buttons: block.buttons ?? [],
  layout: block.layout ?? null,
  controls:
    Array.isArray(block.controls) && block.controls.length
      ? block.controls.map(normalizeControl)
      : fallbackControlsFromLegacy({
          id: block.id,
          configurationId: block.configurationId ?? 0,
          name: block.name,
          description: block.description ?? null,
          inputVariables: block.inputVariables ?? [],
          watchVariableIds: block.watchVariableIds ?? [],
          buttons: block.buttons ?? [],
          layout: block.layout ?? null
        })
});

const useManualModeBlocksApi = () => {
  const basePath = '/manual-mode/blocks';

  const fetchBlocks = async (
    configurationId?: number
  ): Promise<ManualModeBlock[]> => {
    const query = configurationId
      ? `?configurationId=${encodeURIComponent(String(configurationId))}`
      : '';
    const res = await serverApi.get(`${basePath}${query}`, { parsed: true });
    const blocks = Array.isArray(res) ? (res as ManualModeBlockResponse[]) : [];

    return blocks.map(normalizeBlock);
  };

  const selectionKey = async (configurationId: number, signal: AbortSignal): Promise<string> => {
    const result = await serverApi.post(
      `/manual-mode/configurations/${configurationId}/selection-key`,
      {},
      { parsed: true, requset: { signal } }
    );
    if (!result || typeof result.key !== 'string' || !result.key) {
      throw new Error('Сервер не подтвердил выбор конфигурации');
    }

    return result.key;
  };

  const applyEntry = async (
    configurationId: number,
    key: string,
    signal: AbortSignal
  ): Promise<ManualModeBlock[]> => {
    const blocks = await serverApi.post(
      `/manual-mode/configurations/${configurationId}/apply-entry`,
      { key },
      // В текущей версии @pksep/reqi POST принимает параметры fetch через requset.
      { parsed: true, requset: { signal } }
    );
    if (!Array.isArray(blocks))
      throw new Error('Сервер не подтвердил применение параметров');

    return blocks.map(normalizeBlock);
  };

  const verifyEntry = async (
    configurationId: number,
    corrections: ManualModeControlValuePayload[],
    signal: AbortSignal
  ): Promise<void> => {
    const result = await serverApi.post<{ verified?: boolean }>(
      `/manual-mode/configurations/${configurationId}/verify-entry`,
      { corrections },
      { parsed: true, requset: { signal } }
    );

    if (!result || typeof result !== 'object' ||
      !('verified' in result) || result.verified !== true) {
      throw new Error('Сервер не подтвердил параметры ручного режима');
    }
  };

  const fetchConfigurations = async (): Promise<ManualModeConfiguration[]> => {
    return (await serverApi.get('/manual-mode/configurations', {
      parsed: true
    })) as ManualModeConfiguration[];
  };

  const createConfiguration = async (
    payload: ManualModeConfigurationPayload
  ): Promise<ManualModeConfiguration> => {
    return (await serverApi.post('/manual-mode/configurations', payload, {
      parsed: true
    })) as ManualModeConfiguration;
  };

  const deleteConfiguration = async (id: number): Promise<void> => {
    await serverApi.delete(`/manual-mode/configurations/${id}`, {
      parsed: true
    });
  };

  const createBlock = async (
    payload: ManualModeBlockPayload
  ): Promise<ManualModeBlock> => {
    const res = await serverApi.post(basePath, payload, { parsed: true });
    return normalizeBlock(res);
  };

  const updateBlock = async (
    id: number,
    payload: Partial<ManualModeBlockPayload>
  ): Promise<ManualModeBlock> => {
    const res = await serverApi.put(`${basePath}/${id}`, payload, {
      parsed: true
    });
    return normalizeBlock(res);
  };

  const deleteBlock = async (id: number): Promise<void> => {
    await serverApi.delete(`${basePath}/${id}`, { parsed: true });
  };

  const fetchBlockState = async (id: number): Promise<ManualModeBlockState> => {
    return (await serverApi.get(`${basePath}/${id}/state`, {
      parsed: true
    })) as ManualModeBlockState;
  };

  const pressButton = async (
    blockId: number,
    buttonId: string,
    variableValues: ManualModeControlValuePayload[] = []
  ) => {
    return serverApi.post(
      `${basePath}/${blockId}/buttons/${buttonId}/press`,
      { variableValues },
      { parsed: true }
    );
  };

  const switchToggle = async (
    blockId: number,
    controlId: string,
    enabled: boolean,
    variableValues: ManualModeControlValuePayload[] = []
  ) => {
    return serverApi.post(
      `${basePath}/${blockId}/toggles/${controlId}/switch`,
      { enabled, variableValues },
      { parsed: true }
    );
  };

  const fetchCycleOverrideVariables = async (cycleId: number) => {
    return serverApi.get(`${basePath}/cycles/${cycleId}/override-variables`, {
      parsed: true
    });
  };

  const fetchOperationOverrideVariables = async (operationId: number) => {
    return serverApi.get(
      `${basePath}/operations/${operationId}/override-variables`,
      {
        parsed: true
      }
    );
  };

  const fetchControlStyles = async (): Promise<ManualModeControlStyle[]> => {
    return (await serverApi.get('/manual-mode/control-styles', {
      parsed: true
    })) as ManualModeControlStyle[];
  };

  const createControlStyle = async (
    payload: ManualModeControlStylePayload
  ): Promise<ManualModeControlStyle> => {
    return (await serverApi.post('/manual-mode/control-styles', payload, {
      parsed: true
    })) as ManualModeControlStyle;
  };

  const updateControlStyle = async (
    id: number,
    payload: Partial<ManualModeControlStylePayload>
  ): Promise<ManualModeControlStyle> => {
    return (await serverApi.put(`/manual-mode/control-styles/${id}`, payload, {
      parsed: true
    })) as ManualModeControlStyle;
  };

  return {
    fetchConfigurations,
    selectionKey,
    applyEntry,
    verifyEntry,
    createConfiguration,
    deleteConfiguration,
    fetchBlocks,
    createBlock,
    updateBlock,
    deleteBlock,
    fetchBlockState,
    pressButton,
    switchToggle,
    fetchCycleOverrideVariables,
    fetchOperationOverrideVariables,
    fetchControlStyles,
    createControlStyle,
    updateControlStyle
  };
};

export default useManualModeBlocksApi;
