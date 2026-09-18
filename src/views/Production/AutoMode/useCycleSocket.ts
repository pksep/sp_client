import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Socket } from 'socket.io-client';
import {
  createCycleSocket,
  type ActionProgressEvent,
  type CycleProgressEvent,
  type CycleSocketCommandResponse,
  type CycleSocketStartPayload,
  type CycleSocketContinuePayload,
  type ChartHistorySelectionPayload
} from '@/api/cycle-socket';

interface UseCycleSocketOptions {
  onCycleProgress: (progress: CycleProgressEvent) => void;
  onActionProgress: (progress: ActionProgressEvent) => void;
  onError?: (message: string) => void;
}

type CycleSocketCommand =
  | {
      event: 'cycle:start';
      payload: CycleSocketStartPayload;
    }
  | {
      event: 'cycle:continue';
      payload: CycleSocketContinuePayload;
    }
  | {
      event: 'cycle:pause';
      payload: {
        cycleId: number;
        type: 'pause';
      };
    }
  | {
      event: 'cycle:emergency';
      payload: {
        cycleId: number;
        type: 'emergency';
      };
    }
  | {
      event: 'chart-history:selection';
      payload: ChartHistorySelectionPayload;
    };

export const useCycleSocket = (options: UseCycleSocketOptions) => {
  const isConnected = ref(false);
  let socket: Socket | null = null;

  const emitCommand = (
    command: CycleSocketCommand
  ): Promise<CycleSocketCommandResponse> => {
    return new Promise((resolve, reject) => {
      if (!socket?.connected) {
        reject(new Error('Нет соединения с сервером циклов'));
        return;
      }

      socket
        .timeout(10000)
        .emit(
          command.event,
          command.payload,
          (error: Error | null, response: CycleSocketCommandResponse) => {
            if (error) {
              reject(error);
              return;
            }

            resolve(response);
          }
        );
    });
  };

  const startCycle = (
    cycleId: number,
    options: CycleSocketStartOptions = {}
  ) => {
    return emitCommand({
      event: 'cycle:start',
      payload: {
        cycleId,
        type: 'start',
        ...options
      }
    });
  };

  const continueCycle = (
    cycleId: number,
    options: CycleSocketContinueOptions = {}
  ) => {
    return emitCommand({
      event: 'cycle:continue',
      payload: {
        cycleId,
        type: 'continue',
        ...options
      }
    });
  };

  const pauseCycle = (cycleId: number) => {
    return emitCommand({
      event: 'cycle:pause',
      payload: {
        cycleId,
        type: 'pause'
      }
    });
  };

  const emergencyStopCycle = (cycleId: number) => {
    return emitCommand({
      event: 'cycle:emergency',
      payload: {
        cycleId,
        type: 'emergency'
      }
    });
  };

  const updateChartSelection = (
    cycleId: number,
    scheduleIds: number[]
  ): Promise<CycleSocketCommandResponse> => {
    return emitCommand({
      event: 'chart-history:selection',
      payload: { cycleId, scheduleIds }
    });
  };

  onMounted(() => {
    socket = createCycleSocket();

    socket.on('connect', () => {
      isConnected.value = true;
    });

    socket.on('disconnect', () => {
      isConnected.value = false;
    });

    socket.on('connect_error', error => {
      isConnected.value = false;
      options.onError?.(error.message || 'Не удалось подключиться к сокету');
    });

    socket.on('cycle:progress', options.onCycleProgress);
    socket.on('action:progress', options.onActionProgress);
    socket.connect();
  });

  onBeforeUnmount(() => {
    socket?.off('cycle:progress', options.onCycleProgress);
    socket?.off('action:progress', options.onActionProgress);
    socket?.disconnect();
    socket = null;
    isConnected.value = false;
  });

  return {
    isConnected,
    startCycle,
    continueCycle,
    pauseCycle,
    emergencyStopCycle,
    updateChartSelection
  };
};

type CycleSocketStartOptions = Omit<
  CycleSocketStartPayload,
  'cycleId' | 'type'
>;
type CycleSocketContinueOptions = Omit<
  CycleSocketContinuePayload,
  'cycleId' | 'type'
>;
