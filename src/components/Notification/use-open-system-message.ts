import { useRouter } from 'vue-router';
import type { PopupMessage } from '@/api/system-messages';
import { useAuthStore } from '@/stores/auth';
import { useMonitorMessages } from '@/stores/monitor-messages';
import { useSystemMessageInbox } from '@/stores/system-message-inbox';
import { showMessage } from '@/utils';

export function useOpenSystemMessage(
  onOpen?: () => void
): (item: PopupMessage) => Promise<void> {
  const router = useRouter();
  const auth = useAuthStore();
  const inbox = useSystemMessageInbox();
  const monitor = useMonitorMessages();
  let navigating = false;

  return async (item: PopupMessage): Promise<void> => {
    const token = auth.getAuth?.token;
    if (!token || navigating || auth.isObserver || !item.createdAt) return;

    const at = Date.parse(item.createdAt);
    if (!Number.isFinite(at)) {
      showMessage('', 'Не удалось определить время сообщения', 'e');
      return;
    }

    navigating = true;
    try {
      if (router.currentRoute.value.name !== 'monitoring') {
        await router.push({ name: 'monitoring' });
      }
      if (
        router.currentRoute.value.name !== 'monitoring' ||
        auth.getAuth?.token !== token ||
        auth.isObserver
      )
        return;

      monitor.pendingMessage = { id: item.id, at };
      onOpen?.();
      await inbox.markRead(item);
    } catch {
      if (auth.getAuth?.token === token) {
        showMessage('', 'Не удалось открыть сообщение в мониторинге', 'e');
      }
    } finally {
      navigating = false;
    }
  };
}
