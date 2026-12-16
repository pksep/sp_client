import { defineStore } from 'pinia';
import { useMonitorMessages } from './monitor-messages';
import { isDesktopApp } from '@/utils/desktop';
import type { AddUserActionNotifiedDto } from '@/stores/dto/notifications/notifications.dto';
import type { PopupMessage } from '@/api/system-messages';

interface ActiveNotification extends AddUserActionNotifiedDto {
  pushKey: number;
  persistent: boolean;
  occurrence?: PopupMessage;
}

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    _userActionNotified: [] as ActiveNotification[],
    nextPushKey: Date.now()
  }),
  getters: {
    getUserActionNotified: state => state._userActionNotified
  },
  actions: {
    addUserActionNotified(
      action: AddUserActionNotifiedDto,
      distinctOccurrence = false,
      occurrence?: PopupMessage
    ): void {
      if (!distinctOccurrence) {
        const warning = ['w', 'Предупреждение'].includes(action.type);
        if (warning || ['e', 'Ошибка', 'Авария'].includes(action.type)) {
          useMonitorMessages().record(
            action.title,
            action.message,
            warning ? 'warning' : 'error'
          );
        }
      }

      if (isDesktopApp()) {
        const text = [action.title, action.message].filter(Boolean).join(': ');
        if (
          action.type === 'e' ||
          action.type === 'Ошибка' ||
          action.type === 'Авария'
        )
          console.error(text);
        else if (action.type === 'w' || action.type === 'Предупреждение')
          console.warn(text);
        else console.info(text);
      }

      const queue = this._userActionNotified;
      const index = queue.findIndex(item => item.id === action.id);
      const persistent =
        distinctOccurrence ||
        ['w', 'e', 'Предупреждение', 'Ошибка', 'Авария'].includes(action.type);
      if (
        index < 0 &&
        !distinctOccurrence &&
        queue.some(
          item =>
            item.type === action.type &&
            item.title === action.title &&
            item.message === action.message
        )
      )
        return;

      const pushKey = ++this.nextPushKey;
      const notification = { ...action, pushKey, persistent, occurrence };
      if (index >= 0) {
        queue.splice(index, 1, notification);
      } else {
        // Не вытесняем непрочитанные сообщения новыми или краткими подтверждениями.
        if (!persistent && queue.length >= 4) return;
        const priority = (item: ActiveNotification): number =>
          item.occurrence?.severity === 'emergency'
            ? 0
            : item.occurrence
              ? 1
              : 2;
        const position = occurrence
          ? queue.findIndex(item => priority(item) > priority(notification))
          : -1;

        if (position < 0) queue.push(notification);
        else queue.splice(position, 0, notification);
      }
    },

    removeUserActionNotified(_id: string | number): void {
      this._userActionNotified = this._userActionNotified.filter(
        item => item.id !== _id
      );
    },

    removeAllUserActionNotified(): void {
      this._userActionNotified = [];
    }
  }
});
