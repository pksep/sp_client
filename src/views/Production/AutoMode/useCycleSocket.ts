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
  let connectionFailed = false;

  function reportDisconnect(message: string): void {
    isConnected.value = false;
    if (connectionFailed || !socket) return;

    connectionFailed = true;
    options.onError?.(message);
  }

  const lastAction = new Map<number, ActionProgressEvent>();

  function reportAction(progress: ActionProgressEvent): void {
    if (progress.status === 'error') {
      console.error('Ошибка действия цикла', {
        previous: lastAction.get(progress.cycleId),
        progress
      });
    } else {
      lastAction.set(progress.cycleId, progress);
    }
    options.onActionProgress(progress);
  }

  function reportCycle(progress: CycleProgressEvent): void {
    if (progress.status === 'emergency' || progress.status === 'error') {
      console.error('Авария цикла', {
        previous: lastAction.get(progress.cycleId),
        progress
      });
    }
    if (['completed', 'error', 'emergency'].includes(progress.status))
      lastAction.delete(progress.cycleId);
    options.onCycleProgress(progress);
  }

  function reportEmergencyButton(response: CycleSocketCommandResponse): void {
    if (!response.success)
      console.error('Ошибка аварийного останова', response.message);
    options.onEmergencyButton(response);
  }

  const emitCommand = (
    command: CycleSocketCommand
  ): Promise<CycleSocketCommandResponse> => {
    const context = {
      event: command.event,
      cycleId:
        'cycleId' in command.payload ? command.payload.cycleId : undefined
    };
    const started = Date.now();
    return new Promise((resolve, reject) => {
      if (!socket?.connected) {
        console.error('Команда не отправлена, нет соединения', context);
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
              console.error('Подтверждение команды не получено', {
                ...context,
                durationMs: Date.now() - started,
                error
              });
              reject(error);
              return;
            }

            if (response?.success === false)
              console.error('Сервер отклонил команду', {
                ...context,
                message: response.message
              });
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
      connectionFailed = false;
      isConnected.value = true;
    });

    socket.on('disconnect', () =>
      reportDisconnect('Потеряно соединение с сервером циклов')
    );
    socket.on('connect_error', error =>
      reportDisconnect(
        'Не удалось подключиться к серверу циклов. ' + error.message
      )
    );

    socket.on('equipment:emergency-stop-result', reportEmergencyButton);
    socket.on('cycle:progress', reportCycle);
    socket.on('action:progress', reportAction);
    if (options.onPhysicalControlAvailable) {
      socket.on(
        'physical-control:available',
        options.onPhysicalControlAvailable
      );
    }
    socket.connect();
  });

  onBeforeUnmount(() => {
    socket?.off('connect');
    socket?.off('disconnect');
    socket?.off('connect_error');
    socket?.off('equipment:emergency-stop-result', reportEmergencyButton);
    socket?.off('cycle:progress', reportCycle);
    socket?.off('action:progress', reportAction);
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
