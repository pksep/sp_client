import { io, type Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth';
import { workModeTabId } from '@/utils/work-mode-tab';
import PATH_TO_SERVER from '@/utils/path';

export type ServerCycleStatus =
  | 'running'
  | 'paused'
  | 'completed'
  | 'error'
  | 'emergency';

export type ServerActionStatus = 'timeout' | 'running' | 'completed' | 'error';

export interface CycleProgressEvent {
  message?: string;
  cycleId: number;
  status: ServerCycleStatus;
  currentActionId?: number;
  currentCycleActionId?: string;
  currentActionName?: string;
  currentIteration?: number;
  loopIteration?: number;
  loopTotal?: number | null;
  actionCompleted?: boolean;
  totalIterations?: number | null;
  infinite?: boolean;
  completedActions: number;
  totalActions: number;
  timestamp: string | Date;
}

export interface ActionProgressEvent {
  cycleId: number;
  actionId: number;
  cycleActionId?: string;
  actionName: string;
  status: ServerActionStatus;
  completedResults: number;
  totalResults: number;
  currentStepId?: number;
  currentStepOrder?: number;
  currentStepName?: string;
  currentStepType?: 'write' | 'compare' | 'wait';
  currentStepStatus?: 'running' | 'completed' | 'error';
  variableId?: number | null;
  actualValue?: number | null;
  currentValue?: number | null;
  compareLeftVariableId?: number | null;
  compareRightVariableId?: number | null;
  compareRightValue?: number | null;
  timestamp: string | Date;
}

export interface CycleSocketCommandResponse {
  success: boolean;
  message: string;
}

export interface CycleSocketActionData {
  actionId: number;
  cycleActionId?: string;
  variableValues?: {
    variableId: number;
    value: number;
  }[];
}

export interface CycleSocketStartPayload {
  cycleId: number;
  type: 'start';
  actionData?: CycleSocketActionData[];
  infinite?: boolean;
  iterationCount?: number;
  stopAtOperationId?: number;
  stopAtCycleActionId?: string;
  scheduleIds?: number[];
}

export interface CycleSocketContinuePayload {
  cycleId: number;
  type: 'continue';
  actionData?: CycleSocketActionData[];
  stopAtOperationId?: number;
  stopAtCycleActionId?: string;
  scheduleIds?: number[];
}

export interface ChartHistorySelectionPayload {
  cycleId: number;
  scheduleIds: number[];
}

export interface CycleSocketPausePayload {
  cycleId: number;
  type: 'pause';
}

export interface CycleSocketEmergencyPayload {
  cycleId: number;
  type: 'emergency';
}

const CYCLE_SOCKET_URL = `${PATH_TO_SERVER.replace(/\/+$/, '')}/automatic-mode`;

export const createCycleSocket = (): Socket => {
  return io(CYCLE_SOCKET_URL, {
    path: '/socket.io/',
    autoConnect: false,
    withCredentials: true,
    auth: callback =>
      callback({
        workModeTab: workModeTabId,
        token: useAuthStore().getAuth?.token
      }),
    transports: ['websocket'],
    forceNew: true
  });
};
