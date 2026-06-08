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

export interface ManualModeBlockButtonBinding {
  id: string;
  label: string;
  color?: string;
  textColor?: string;
  cycleId: number;
  variableIds: number[];
}

export type ManualModeControlType =
  | 'numberInput'
  | 'watchValue'
  | 'button'
  | 'toggle';

export type ManualModeToggleMode =
  | 'twoCycles'
  | 'singleCycle'
  | 'writeVariable';

interface ManualModeControlBase {
  id: string;
  type: ManualModeControlType;
  label: string;
}

export interface ManualModeNumberInputControl extends ManualModeControlBase {
  type: 'numberInput';
  variableId: number;
  defaultValue?: number;
  min?: number;
  max?: number;
}

export interface ManualModeWatchValueControl extends ManualModeControlBase {
  type: 'watchValue';
  variableId: number;
}

export interface ManualModeButtonControl extends ManualModeControlBase {
  type: 'button';
  color?: string;
  textColor?: string;
  cycleId: number;
  variableIds: number[];
}

export interface ManualModeToggleControl extends ManualModeControlBase {
  type: 'toggle';
  mode: ManualModeToggleMode;
  variableIds?: number[];
  cycleId?: number;
  onCycleId?: number;
  offCycleId?: number;
  variableId?: number;
  onValue?: number;
  offValue?: number;
  defaultValue?: boolean;
}

export type ManualModeControl =
  | ManualModeNumberInputControl
  | ManualModeWatchValueControl
  | ManualModeButtonControl
  | ManualModeToggleControl;

export interface ManualModeBlock {
  id: number;
  name: string;
  description?: string | null;
  inputVariables: ManualModeBlockVariableBinding[];
  watchVariableIds: number[];
  buttons: ManualModeBlockButtonBinding[];
  layout?: ManualModeBlockLayout | null;
  controls: ManualModeControl[];
}

export interface ManualModeBlockPayload {
  name: string;
  description?: string | null;
  layout?: ManualModeBlockLayout | null;
  controls?: ManualModeControl[];
  inputVariables?: ManualModeBlockVariableBinding[];
  watchVariableIds?: number[];
  buttons?: ManualModeBlockButtonBinding[];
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
      cycleId: button.cycleId,
      variableIds: button.variableIds
    })
  )
];

const normalizeBlock = (block: any): ManualModeBlock => ({
  id: block.id,
  name: block.name,
  description: block.description ?? null,
  inputVariables: block.inputVariables ?? [],
  watchVariableIds: block.watchVariableIds ?? [],
  buttons: block.buttons ?? [],
  layout: block.layout ?? null,
  controls:
    Array.isArray(block.controls) && block.controls.length
      ? block.controls
      : fallbackControlsFromLegacy({
          id: block.id,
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

  const fetchBlocks = async (): Promise<ManualModeBlock[]> => {
    const res = await serverApi.get(basePath, { parsed: true });
    return (res as any[]).map(normalizeBlock);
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

  return {
    fetchBlocks,
    createBlock,
    updateBlock,
    deleteBlock,
    fetchBlockState,
    pressButton,
    switchToggle,
    fetchCycleOverrideVariables
  };
};

export default useManualModeBlocksApi;
