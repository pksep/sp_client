import { io, type Socket } from 'socket.io-client';
import PATH_TO_SERVER from '@/utils/path';

export interface VariableValueEvent {
  variableId: number;
  registerAddress: number;
  value: number;
}

export interface VariablesSubscribePayload {
  variableIds: number[];
  intervalMs?: number;
}

const VARIABLES_SOCKET_URL = `${PATH_TO_SERVER.replace(/\/+$/, '')}/variables`;

export const createVariablesSocket = (): Socket => {
  return io(VARIABLES_SOCKET_URL, {
    autoConnect: false,
    withCredentials: true
  });
};
