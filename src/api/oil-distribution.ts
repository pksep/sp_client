import serverApi from '@/utils/api/server-api';

export type OilOrderStatus =
  | 'draft'
  | 'reserved'
  | 'starting'
  | 'running'
  | 'paused'
  | 'awaiting_confirmation'
  | 'completed'
  | 'cancelled'
  | 'failed';

export interface LiquidTank {
  id: number;
  equipmentInstanceId: string;
  name: string;
  capacity: string;
  currentVolume: string;
  unit: string;
}

export interface LiquidTransfer {
  id: number;
  sourceTankId: number;
  targetTankId: number | null;
  requestedVolume: string;
  transferredVolume: string;
  flowRate: string;
  status: 'running' | 'paused' | 'completed' | 'cancelled';
  sourceTank?: LiquidTank;
  targetTank?: LiquidTank;
}

export interface OilMaterial {
  id: number;
  code: string;
  name: string;
  density: string | null;
  unit: string;
}

export interface OilInventoryLot {
  id: number;
  materialId: number;
  tankId: number;
  batch: string;
  quantity: string;
  reservedQuantity: string;
  material?: OilMaterial;
  tank?: LiquidTank;
}

export interface OilDispensingPoint {
  id: number;
  code: string;
  name: string;
  equipmentInstanceId: string;
  workflowId: number;
  resourceKey: string;
  workflow?: { id: number; name: string };
}

export interface OilWorkflowRun {
  id: number;
  status: string;
  progress?: {
    completedNodes: number;
    totalNodes: number;
    currentNodeName?: string | null;
  };
}

export interface OilTransferOrder {
  id: number;
  number: string;
  lotId: number;
  dispensingPointId: number;
  plannedQuantity: string;
  actualQuantity: string;
  status: OilOrderStatus;
  priority: number;
  operatorId: number | null;
  workflowRunId: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  lot?: OilInventoryLot;
  dispensingPoint?: OilDispensingPoint;
  workflowRun?: OilWorkflowRun;
  createdAt: string;
  updatedAt: string;
}

export interface OilInventoryTransaction {
  id: number;
  lotId: number;
  orderId: number | null;
  type: 'receipt' | 'reserve' | 'release' | 'issue' | 'adjustment';
  quantity: string;
  balanceAfter: string;
  details: Record<string, unknown>;
  createdAt: string;
  lot?: OilInventoryLot;
  order?: OilTransferOrder;
}

export interface OilDashboard {
  materials: number;
  points: number;
  physicalQuantity: number;
  reservedQuantity: number;
  activeOrders: number;
  completedOrders: number;
}

export interface ScadaAlarm {
  id: number;
  code: string;
  severity: 'info' | 'warning' | 'critical';
  sourceType: string;
  sourceId: string | null;
  message: string;
  status: 'active' | 'acknowledged' | 'cleared';
  details: Record<string, unknown>;
  triggeredAt: string;
}

export interface ScadaInterlockRule {
  id: number;
  code: string;
  name: string;
  enabled: boolean;
  conditionType: 'tank-min-volume' | 'tank-max-volume';
  tankId: number;
  threshold: string;
  message: string;
  severity: ScadaAlarm['severity'];
  tank?: LiquidTank;
}

const parsed = { parsed: true };
const oilPath = '/apps/oil-distribution';
const simulationPath = '/core/simulation';

const useOilDistributionApi = () => ({
  getDashboard: async () =>
    (await serverApi.get(
      `${oilPath}/dashboard`,
      parsed
    )) as unknown as OilDashboard,
  getMaterials: async () =>
    (await serverApi.get(
      `${oilPath}/materials`,
      parsed
    )) as unknown as OilMaterial[],
  createMaterial: (payload: {
    code: string;
    name: string;
    density?: number;
    unit?: string;
  }) => serverApi.post(`${oilPath}/materials`, payload, parsed),
  getLots: async () =>
    (await serverApi.get(
      `${oilPath}/lots`,
      parsed
    )) as unknown as OilInventoryLot[],
  createLot: (payload: {
    materialId: number;
    tankId: number;
    batch: string;
    quantity: number;
  }) => serverApi.post(`${oilPath}/lots`, payload, parsed),
  getPoints: async () =>
    (await serverApi.get(
      `${oilPath}/points`,
      parsed
    )) as unknown as OilDispensingPoint[],
  createPoint: (payload: {
    code: string;
    name: string;
    equipmentInstanceId: string;
    workflowId: number;
    resourceKey: string;
  }) => serverApi.post(`${oilPath}/points`, payload, parsed),
  getOrders: async () =>
    (await serverApi.get(
      `${oilPath}/orders`,
      parsed
    )) as unknown as OilTransferOrder[],
  createOrder: (payload: {
    number: string;
    lotId: number;
    dispensingPointId: number;
    plannedQuantity: number;
    priority?: number;
    operatorId?: number;
  }) => serverApi.post(`${oilPath}/orders`, payload, parsed),
  reserveOrder: (id: number) =>
    serverApi.post(`${oilPath}/orders/${id}/reserve`, {}, parsed),
  startOrder: (
    id: number,
    payload: { operatorId?: number; testMode?: boolean }
  ) => serverApi.post(`${oilPath}/orders/${id}/start`, payload, parsed),
  refreshOrder: (id: number) =>
    serverApi.post(`${oilPath}/orders/${id}/refresh`, {}, parsed),
  pauseOrder: (id: number) =>
    serverApi.post(`${oilPath}/orders/${id}/pause`, {}, parsed),
  completeOrder: (
    id: number,
    payload: { actualQuantity: number; operatorId?: number }
  ) => serverApi.post(`${oilPath}/orders/${id}/complete`, payload, parsed),
  cancelOrder: (id: number) =>
    serverApi.post(`${oilPath}/orders/${id}/cancel`, {}, parsed),
  getTransactions: async () =>
    (await serverApi.get(
      `${oilPath}/transactions`,
      parsed
    )) as unknown as OilInventoryTransaction[],
  getTanks: async () =>
    (await serverApi.get(
      `${simulationPath}/tanks`,
      parsed
    )) as unknown as LiquidTank[],
  createTank: (payload: {
    equipmentInstanceId: string;
    name: string;
    capacity: number;
    currentVolume: number;
    unit?: string;
  }) => serverApi.post(`${simulationPath}/tanks`, payload, parsed),
  getTransfers: async () =>
    (await serverApi.get(
      `${simulationPath}/transfers`,
      parsed
    )) as unknown as LiquidTransfer[],
  startTransfer: (payload: {
    sourceTankId: number;
    targetTankId?: number;
    volume: number;
    flowRate: number;
  }) => serverApi.post(`${simulationPath}/transfers`, payload, parsed),
  advanceTransfer: (id: number, seconds = 1) =>
    serverApi.post(
      `${simulationPath}/transfers/${id}/advance`,
      { seconds },
      parsed
    ),
  pauseTransfer: (id: number) =>
    serverApi.post(`${simulationPath}/transfers/${id}/pause`, {}, parsed),
  resumeTransfer: (id: number) =>
    serverApi.post(`${simulationPath}/transfers/${id}/resume`, {}, parsed),
  cancelTransfer: (id: number) =>
    serverApi.post(`${simulationPath}/transfers/${id}/cancel`, {}, parsed),
  getAlarms: async () =>
    (await serverApi.get('/core/alarms', parsed)) as unknown as ScadaAlarm[],
  acknowledgeAlarm: (id: number) =>
    serverApi.post(`/core/alarms/${id}/acknowledge`, {}, parsed),
  clearAlarm: (id: number) =>
    serverApi.post(`/core/alarms/${id}/clear`, {}, parsed),
  getInterlocks: async () =>
    (await serverApi.get(
      '/core/interlocks',
      parsed
    )) as unknown as ScadaInterlockRule[],
  createInterlock: (payload: {
    code: string;
    name: string;
    enabled?: boolean;
    conditionType: ScadaInterlockRule['conditionType'];
    tankId: number;
    threshold: number;
    message: string;
    severity?: ScadaAlarm['severity'];
  }) => serverApi.post('/core/interlocks', payload, parsed)
});

export default useOilDistributionApi;
