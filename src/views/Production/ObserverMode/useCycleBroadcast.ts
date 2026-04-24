import { onBeforeUnmount, onMounted } from 'vue';
import { useCycleStore, type CycleSnapshot } from '@/stores/cycle';

type Role = 'publisher' | 'subscriber';

type BroadcastMessage =
  | { type: 'snapshot'; payload: CycleSnapshot }
  | { type: 'request-snapshot' };

const CHANNEL_NAME = 'sp-cycle-broadcast-v1';

/**
 * Синхронизирует состояние useCycleStore между вкладками.
 *
 * - publisher (автоматический режим): вещает snapshot при каждом изменении
 *   стора и отвечает на request-snapshot от новых подписчиков.
 * - subscriber (режим наблюдателя): при монтировании запрашивает актуальный
 *   snapshot и применяет входящие снимки через hydrateFromSnapshot.
 *   Локальный таймер в сторе не стартует — все значения приходят от publisher.
 */
export function useCycleBroadcast(role: Role): void {
  if (typeof BroadcastChannel === 'undefined') return;

  const cycleStore = useCycleStore();
  let channel: BroadcastChannel | null = null;
  let unsubscribe: (() => void) | null = null;

  const send = (message: BroadcastMessage): void => {
    channel?.postMessage(message);
  };

  onMounted(() => {
    channel = new BroadcastChannel(CHANNEL_NAME);

    if (role === 'publisher') {
      unsubscribe = cycleStore.$subscribe(
        () => send({ type: 'snapshot', payload: cycleStore.getSnapshot() }),
        { detached: true }
      );

      channel.onmessage = (event: MessageEvent<BroadcastMessage>) => {
        if (event.data?.type === 'request-snapshot') {
          send({ type: 'snapshot', payload: cycleStore.getSnapshot() });
        }
      };

      // Первичная трансляция для уже открытых подписчиков
      send({ type: 'snapshot', payload: cycleStore.getSnapshot() });
      return;
    }

    // subscriber
    channel.onmessage = (event: MessageEvent<BroadcastMessage>) => {
      if (event.data?.type === 'snapshot') {
        cycleStore.hydrateFromSnapshot(event.data.payload);
      }
    };

    // Попросить издателя прислать актуальный snapshot
    send({ type: 'request-snapshot' });
  });

  onBeforeUnmount(() => {
    unsubscribe?.();
    unsubscribe = null;
    channel?.close();
    channel = null;
  });
}
