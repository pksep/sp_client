import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';

export interface ManualSnapshot {
  isOnline: boolean;
  networkPressure: number | null;
  pistonPressure: number | null;
  rodPressure: number | null;
  calculatedPressure: number | null;
  setPressure: number | null;
  hydraulicPressure: number | null;
  pressureChangeSpeed: number | null;
  maxPressure: number;
  maxForce: number;
  toleranceValue: number;
  upperLimitPressure: number;
  upperLimitForce: number;
  lowerLimitPressure: number;
  lowerLimitForce: number;
  isHydraulic: boolean;
  isSupportEnabled: boolean;
}

type BroadcastMessage =
  | { type: 'snapshot'; payload: ManualSnapshot }
  | { type: 'request-snapshot' };

const CHANNEL_NAME = 'sp-manual-broadcast-v1';

/**
 * Publisher для ручного режима. Транслирует текущий snapshot через
 * BroadcastChannel при изменении `watchSource` и отвечает на запросы
 * от только что открывшихся подписчиков (режим наблюдателя).
 *
 * @param buildSnapshot — функция, собирающая snapshot из реактивного state.
 * @param watchSource   — реактивный источник (обычно тот же reactive-объект state),
 *                        изменения которого должны триггерить трансляцию.
 */
export function useManualPublisher(
  buildSnapshot: () => ManualSnapshot,
  watchSource: object
): void {
  if (typeof BroadcastChannel === 'undefined') return;

  let channel: BroadcastChannel | null = null;
  let stopWatch: (() => void) | null = null;

  const send = (message: BroadcastMessage): void => {
    channel?.postMessage(message);
  };

  onMounted(() => {
    channel = new BroadcastChannel(CHANNEL_NAME);

    channel.onmessage = (event: MessageEvent<BroadcastMessage>) => {
      if (event.data?.type === 'request-snapshot') {
        send({ type: 'snapshot', payload: buildSnapshot() });
      }
    };

    stopWatch = watch(
      () => watchSource,
      () => send({ type: 'snapshot', payload: buildSnapshot() }),
      { deep: true }
    );

    // Первичная трансляция — для уже открытых подписчиков
    send({ type: 'snapshot', payload: buildSnapshot() });
  });

  onBeforeUnmount(() => {
    stopWatch?.();
    stopWatch = null;
    channel?.close();
    channel = null;
  });
}

/**
 * Subscriber для ручного режима. Возвращает реактивный snapshot, который
 * обновляется при получении сообщений из BroadcastChannel. `null`, если от
 * publisher-а ещё ничего не пришло.
 */
export function useManualSubscriber(): Ref<ManualSnapshot | null> {
  const snapshot = ref<ManualSnapshot | null>(null);

  if (typeof BroadcastChannel === 'undefined') return snapshot;

  let channel: BroadcastChannel | null = null;

  onMounted(() => {
    channel = new BroadcastChannel(CHANNEL_NAME);

    channel.onmessage = (event: MessageEvent<BroadcastMessage>) => {
      if (event.data?.type === 'snapshot') {
        snapshot.value = event.data.payload;
      }
    };

    channel.postMessage({
      type: 'request-snapshot'
    } satisfies BroadcastMessage);
  });

  onBeforeUnmount(() => {
    channel?.close();
    channel = null;
  });

  return snapshot;
}
