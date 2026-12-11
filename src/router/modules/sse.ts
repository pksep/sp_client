import { v4 } from 'uuid';
import { ReqSse } from '@/utils/req';
import { useUsersStore } from '@/stores/users';
import { useNotificationsStore } from '@/stores/notifications';

export class RouterSseEvents {
  #eventSSEListeners: EventSource[] = [];
  #watchingPaths: string[] = [];

  removeListeners(): void {
    useNotificationsStore().removeAllUserActionNotified();

    this.#eventSSEListeners.forEach(el => el.close());

    this.#eventSSEListeners.length = 0;
  }

  updateListener(path: string): void {
    this.#matchPathActNotified(path);
    for (const wp of this.#watchingPaths) {
      const el = this.#createWatchSSEvent(wp);
      this.#eventSSEListeners.push(el);
    }
  }

  /**
   * Если перешли по пути ... подписываемся на события ...
   * @param {*} path
   * @returns
   */
  #matchPathActNotified(path: string): void {
    this.#watchingPaths.length = 0;

    switch (path) {
      // ----- Deficits
      case '/deficitizd':
        this.#watchingPaths.push('api/sclad/sse-deficit');
        break;
      case '/deficitcbed':
        this.#watchingPaths.push('api/sclad/sse-deficit');
        break;
      case '/deficitdetal':
        this.#watchingPaths.push('api/sclad/sse-deficit-detal');
        break;
      // ----- Workings
      case '/metalloworking':
        this.#watchingPaths.push('api/metaloworking/sse-metalloworking');
        break;
      case '/metalloworkingsclad':
        this.#watchingPaths.push('api/metaloworking/sse-metalloworking');
        break;
      case '/assembly':
        this.#watchingPaths.push('api/assemble/sse-assembly');
        break;
      case '/assemblysclad':
        this.#watchingPaths.push('api/assemble/sse-assembly');
        break;
      case '/completcbed':
        this.#watchingPaths.push('api/assemble/sse-cbed-kit');
        break;
      case '/complectizd':
        this.#watchingPaths.push('api/assemble/sse-product-kit');
        break;
      case '/complect_kit':
        this.#watchingPaths.push('api/assemble/sse-complect-kit');
        break;
    }
  }

  #createWatchSSEvent(wp: string): EventSource {
    const el = ReqSse(wp);
    const notifications = useNotificationsStore();
    const users = useUsersStore();

    el.onmessage = async ({ data }) => {
      if (!data || typeof data !== 'string') return;

      try {
        const { message, user_id } = JSON.parse(data);
        if (typeof message !== 'string' || !message.trim()) return;

        const list = user_id
          ? await users.getAllUsers({ light: true, checkedCache: true }).catch(() => null)
          : null;
        if (el.readyState === EventSource.CLOSED) return;

        const initiator = list?.find(user => String(user.id) === String(user_id));
        notifications.addUserActionNotified({
          id: v4(),
          title: initiator?.login || 'Сообщение',
          message,
          type: 'i'
        });
      } catch (err) {
        console.error(err);
      }
    };

    return el;
  }
}
