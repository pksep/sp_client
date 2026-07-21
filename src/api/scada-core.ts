import serverApi from '@/utils/api/server-api';

export type VersionStatus = 'draft' | 'published' | 'archived';

export interface EquipmentPort {
  key: string;
  name: string;
  direction: 'input' | 'output' | 'bidirectional';
  medium: string;
  required?: boolean;
}

export interface EquipmentSignal {
  key: string;
  name: string;
  access: 'read' | 'write' | 'read-write';
  required?: boolean;
}

export interface EquipmentType {
  id: number;
  key: string;
  name: string;
  description?: string | null;
  capabilities: string[];
  ports: EquipmentPort[];
  signals: EquipmentSignal[];
  visual: Record<string, unknown>;
}

export interface SchemeDocument {
  instances: {
    id: string;
    equipmentTypeId: number;
    name: string;
    position: { x: number; y: number };
    config?: Record<string, unknown>;
    bindings: { signalKey: string; variableId: number }[];
  }[];
  connections: {
    id: string;
    from: { instanceId: string; portKey: string };
    to: { instanceId: string; portKey: string };
  }[];
  viewport?: Record<string, unknown>;
}

export interface Version<T> {
  id: number;
  version: number;
  status: VersionStatus;
  document: T;
}

export interface CoreDefinition<T> {
  id: number;
  name: string;
  description?: string | null;
  publishedVersionId: number | null;
  versions: Version<T>[];
}

export interface WorkflowNode {
  id: string;
  type: 'sequence' | 'parallel' | 'runCycle' | 'wait' | 'condition';
  name?: string;
  children?: WorkflowNode[];
  cycleId?: number;
  iterationCount?: number;
  testMode?: boolean;
  durationMs?: number;
  variableId?: number;
  operator?: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte';
  value?: number;
  then?: WorkflowNode;
  else?: WorkflowNode;
  resources?: { key: string; mode: 'shared' | 'exclusive' | 'reservation' }[];
}

export interface WorkflowDocument {
  root: WorkflowNode | null;
}

const parsed = { parsed: true };

const useScadaCoreApi = () => ({
  getEquipmentTypes: async () =>
    (await serverApi.get(
      '/core/equipment-types',
      parsed
    )) as unknown as EquipmentType[],
  createEquipmentType: (payload: Omit<EquipmentType, 'id'>) =>
    serverApi.post('/core/equipment-types', payload, parsed),
  getSchemes: async () =>
    (await serverApi.get(
      '/core/schemes',
      parsed
    )) as unknown as CoreDefinition<SchemeDocument>[],
  getScheme: async (id: number) =>
    (await serverApi.get(
      `/core/schemes/${id}`,
      parsed
    )) as unknown as CoreDefinition<SchemeDocument>,
  createScheme: (payload: { name: string; description?: string }) =>
    serverApi.post('/core/schemes', payload, parsed),
  createSchemeDraft: (id: number) =>
    serverApi.post(`/core/schemes/${id}/versions`, {}, parsed),
  saveSchemeDraft: (
    schemeId: number,
    versionId: number,
    document: SchemeDocument
  ) =>
    serverApi.put(
      `/core/schemes/${schemeId}/versions/${versionId}`,
      { document },
      parsed
    ),
  publishScheme: (schemeId: number, versionId: number) =>
    serverApi.post(
      `/core/schemes/${schemeId}/versions/${versionId}/publish`,
      {},
      parsed
    ),
  getWorkflows: async () =>
    (await serverApi.get(
      '/core/workflows',
      parsed
    )) as unknown as CoreDefinition<WorkflowDocument>[],
  getWorkflow: async (id: number) =>
    (await serverApi.get(
      `/core/workflows/${id}`,
      parsed
    )) as unknown as CoreDefinition<WorkflowDocument>,
  createWorkflow: (payload: { name: string; description?: string }) =>
    serverApi.post('/core/workflows', payload, parsed),
  createWorkflowDraft: (id: number) =>
    serverApi.post(`/core/workflows/${id}/versions`, {}, parsed),
  saveWorkflowDraft: (
    workflowId: number,
    versionId: number,
    document: WorkflowDocument
  ) =>
    serverApi.put(
      `/core/workflows/${workflowId}/versions/${versionId}`,
      { document },
      parsed
    ),
  publishWorkflow: (workflowId: number, versionId: number) =>
    serverApi.post(
      `/core/workflows/${workflowId}/versions/${versionId}/publish`,
      {},
      parsed
    )
});

export default useScadaCoreApi;
