import { useRouter } from 'vue-router';
import type { PopupMessage } from '@/api/system-messages';
import { useAuthStore } from '@/stores/auth';
import { useBackendConnectionStore } from '@/stores/backend-connection';
import { useMonitorMessages } from '@/stores/monitor-messages';
import { useSystemMessageInbox } from '@/stores/system-message-inbox';
import { showMessage } from '@/utils';

export function useOpenSystemMessage(
  onOpen?: () => void
): (item: PopupMessage) => Promise<void> {
  const router = useRouter();
  const auth = useAuthStore();
  const connection = useBackendConnectionStore();
  const inbox = useSystemMessageInbox();
  const monitor = useMonitorMessages();
  let navigating = false;

  return async (item: PopupMessage): Promise<void> => {
    const token = auth.getAuth?.token;
    const canOpen = (): boolean =>
      !!token &&
      auth.getAuth?.token === token &&
      !auth.isObserver &&
      !connection.isBlocking;

    if (navigating || !item.createdAt || !canOpen()) return;

    const at = Date.parse(item.createdAt);
    if (!Number.isFinite(at)) {
      showMessage('', 'Не удалось определить время сообщения', 'e');
      return;
    }

    navigating = true;
    try {
      if (
        router.currentRoute.value.name !== 'monitoring' &&
        (await router.push({ name: 'monitoring' }))
      )
        return;

      const inMonitor = (): boolean =>
        router.currentRoute.value.name === 'monitoring' && canOpen();

      if (!inMonitor()) return;

      monitor.pendingMessage = {
        id: item.id,
        at,
        onShown: (): void => {
          if (inMonitor()) void inbox.markRead(item);
        }
      };
      onOpen?.();
    } catch {
      if (auth.getAuth?.token === token) {
        showMessage('', 'Не удалось открыть сообщение в мониторинге', 'e');
      }
    } finally {
      navigating = false;
    }
  };
}
