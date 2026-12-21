import { defineStore } from 'pinia';
import {
  markSystemMessageRead,
  type PopupMessage
} from '@/api/system-messages';
import { useAuthStore } from './auth';
import { useNotificationsStore } from './notifications';
import { showMessage } from '@/utils';

let readUpdates: BroadcastChannel | undefined;

export const useSystemMessageInbox = defineStore('system-message-inbox', {
  state: () => ({
    items: [] as PopupMessage[],
    reading: new Set<string>()
  }),

  getters: {
    unreadCount: state => state.items.filter(item => !item.isRead).length,
    ordered: state => [
      ...state.items.filter(item => !item.isRead),
      ...state.items.filter(item => item.isRead)
    ]
  },

  actions: {
    syncReadUpdates(userId: number, signal: AbortSignal): void {
      if (typeof BroadcastChannel === 'undefined') return;

      const channel = new BroadcastChannel('system-message-reads-' + userId);
      readUpdates = channel;
      channel.onmessage = (event: MessageEvent<string>): void => {
        this.applyRead(event.data);
      };
      signal.addEventListener(
        'abort',
        () => {
          channel.close();
          if (readUpdates === channel) readUpdates = undefined;
        },
        { once: true }
      );
    },

    applyRead(id: string): void {
      const current = this.items.find(message => message.id === id);
      if (current) current.isRead = true;
      useNotificationsStore().removeUserActionNotified('system:' + id);
    },

    merge(messages: PopupMessage[]): void {
      if (!messages.length) return;

      const byId = new Map<string, PopupMessage>();
      for (const item of this.items) byId.set(item.id, item);

      for (const item of messages) {
        byId.set(item.id, {
          ...item,
          isRead: item.isRead || !!byId.get(item.id)?.isRead
        });
      }

      const notifications = useNotificationsStore();
      for (const { occurrence } of notifications.getUserActionNotified) {
        if (occurrence && byId.get(occurrence.id)?.isRead) {
          notifications.removeUserActionNotified('system:' + occurrence.id);
        }
      }

      // BIGINT приходит строкой. Порядок сохраняется и за пределами точности Number.
      const newestFirst = [...byId.values()].sort(
        (a, b) => b.id.length - a.id.length || b.id.localeCompare(a.id)
      );
      const oldestId = BigInt(newestFirst[0].id) - BigInt(512);
      this.items = newestFirst.filter(item => BigInt(item.id) > oldestId);
    },

    async markRead(item: PopupMessage): Promise<void> {
      if (item.isRead || this.reading.has(item.id)) return;

      const auth = useAuthStore();
      const token = auth.getAuth?.token;
      if (!token) return;
      this.reading.add(item.id);

      try {
        await markSystemMessageRead(item.id);
        if (auth.getAuth?.token !== token) return;

        this.applyRead(item.id);
        readUpdates?.postMessage(item.id);
      } catch {
        if (auth.getAuth?.token === token) {
          showMessage(
            '',
            'Не удалось отметить системное сообщение прочитанным',
            'e'
          );
        }
      } finally {
        if (auth.getAuth?.token === token) this.reading.delete(item.id);
      }
    }
  }
});
