import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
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
  onPhysicalControlAvailable?: () => void;
  onEmergencyButton: (response: CycleSocketCommandResponse) => void;
}

interface UseCycleSocketResult {
  isConnected: Ref<boolean>;
  pressEmergencyButton: () => Promise<CycleSocketCommandResponse>;
  startCycle: (
    cycleId: number,
    options?: CycleSocketStartOptions
  ) => Promise<CycleSocketCommandResponse>;
  continueCycle: (
    cycleId: number,
    options?: CycleSocketContinueOptions
  ) => Promise<CycleSocketCommandResponse>;
  pauseCycle: (cycleId: number) => Promise<CycleSocketCommandResponse>;
  emergencyStopCycle: (cycleId: number) => Promise<CycleSocketCommandResponse>;
  updateChartSelection: (
    cycleId: number,
    scheduleIds: number[]
  ) => Promise<CycleSocketCommandResponse>;
  bindPhysicalControl: (
    cycleId: number,
    scheduleIds: number[]
  ) => Promise<CycleSocketCommandResponse>;
  unbindPhysicalControl: () => Promise<CycleSocketCommandResponse>;
}

type CycleSocketCommand =
  | { event: 'equipment:emergency-stop'; payload: Record<string, never> }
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
    }
  | {
      event: 'physical-control:bind';
      payload: { cycleId: number; scheduleIds: number[] };
    }
  | {
      event: 'physical-control:unbind';
      payload: Record<string, never>;
    };

export const useCycleSocket = (
  options: UseCycleSocketOptions
): UseCycleSocketResult => {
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
  ): Promise<CycleSocketCommandResponse> => {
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
  ): Promise<CycleSocketCommandResponse> => {
    return emitCommand({
      event: 'cycle:continue',
      payload: {
        cycleId,
        type: 'continue',
        ...options
      }
    });
  };

  const pauseCycle = (cycleId: number): Promise<CycleSocketCommandResponse> => {
    return emitCommand({
      event: 'cycle:pause',
      payload: {
        cycleId,
        type: 'pause'
      }
    });
  };

  const emergencyStopCycle = (
    cycleId: number
  ): Promise<CycleSocketCommandResponse> => {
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

  const bindPhysicalControl = (
    cycleId: number,
    scheduleIds: number[]
  ): Promise<CycleSocketCommandResponse> => {
    return emitCommand({
      event: 'physical-control:bind',
      payload: { cycleId, scheduleIds }
    });
  };

  const unbindPhysicalControl = (): Promise<CycleSocketCommandResponse> => {
    return emitCommand({
      event: 'physical-control:unbind',
      payload: {}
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

    socket.on('equipment:emergency-stop-result', options.onEmergencyButton);
    socket.on('cycle:progress', options.onCycleProgress);
    socket.on('action:progress', options.onActionProgress);
    if (options.onPhysicalControlAvailable) {
      socket.on(
        'physical-control:available',
        options.onPhysicalControlAvailable
      );
    }
    socket.connect();
  });

  onBeforeUnmount(() => {
    socket?.off('equipment:emergency-stop-result', options.onEmergencyButton);
    socket?.off('cycle:progress', options.onCycleProgress);
    socket?.off('action:progress', options.onActionProgress);
    if (options.onPhysicalControlAvailable) {
      socket?.off(
        'physical-control:available',
        options.onPhysicalControlAvailable
      );
    }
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
    pressEmergencyButton: () =>
      emitCommand({ event: 'equipment:emergency-stop', payload: {} }),
    updateChartSelection,
    bindPhysicalControl,
    unbindPhysicalControl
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
