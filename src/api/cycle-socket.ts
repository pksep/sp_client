import { io, type Socket } from 'socket.io-client';
import { DIRECT_PATH_TO_SERVER } from '@/utils/path';

export type ServerCycleStatus =
  | 'running'
  | 'paused'
  | 'completed'
  | 'error'
  | 'emergency';

export type ServerActionStatus = 'running' | 'completed' | 'error';

export interface CycleProgressEvent {
  cycleId: number;
  status: ServerCycleStatus;
  currentActionId?: number;
  currentActionName?: string;
  completedActions: number;
  totalActions: number;
  timestamp: string | Date;
}

export interface ActionProgressEvent {
  cycleId: number;
  actionId: number;
  actionName: string;
  status: ServerActionStatus;
  completedResults: number;
  totalResults: number;
  timestamp: string | Date;
}

export interface CycleSocketCommandResponse {
  success: boolean;
  message: string;
}

export interface CycleSocketActionData {
  actionId: number;
  variableValues?: {
    variableId: number;
    value: number;
  }[];
}

export interface CycleSocketStartPayload {
  cycleId: number;
  type: 'start';
  actionData?: CycleSocketActionData[];
}

export interface CycleSocketPausePayload {
  cycleId: number;
  type: 'pause';
}

export interface CycleSocketEmergencyPayload {
  cycleId: number;
  type: 'emergency';
}

const CYCLE_SOCKET_URL = `${DIRECT_PATH_TO_SERVER.replace(/\/+$/, '')}/cycles`;

export const createCycleSocket = (): Socket => {
  return io(CYCLE_SOCKET_URL, {
    path: '/socket.io/',       // Путь по умолчанию
    autoConnect: false,
    withCredentials: true,     // Флаг для передачи кук/заголовков
    transports: ['websocket'], // Принудительно WebSocket (как в wscat)
    forceNew: true
  });
};
