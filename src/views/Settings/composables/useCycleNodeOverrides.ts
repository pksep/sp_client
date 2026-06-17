import { reactive } from 'vue';

// Реактивный словарь: nodeId → { variableId → value }
// Общий между CycleEditorPage и CycleActionNode
const overrides = reactive<Record<string, Record<number, number>>>({});

export function useCycleNodeOverrides() {
  const getOverride = (
    nodeId: string,
    variableId: number
  ): number | undefined => {
    return overrides[nodeId]?.[variableId];
  };

  const setOverride = (nodeId: string, variableId: number, value: number) => {
    if (!overrides[nodeId]) {
      overrides[nodeId] = {};
    }
    overrides[nodeId][variableId] = value;
  };

  const setNodeOverrides = (nodeId: string, values: Record<number, number>) => {
    overrides[nodeId] = { ...values };
  };

  const getNodeOverrides = (nodeId: string): Record<number, number> => {
    return overrides[nodeId] || {};
  };

  const clear = () => {
    Object.keys(overrides).forEach(key => delete overrides[key]);
  };

  return {
    getOverride,
    setOverride,
    setNodeOverrides,
    getNodeOverrides,
    clear
  };
}
