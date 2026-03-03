import { v4 } from 'uuid';
import { ReqSse } from '@/utils/req';
import { useSSEStore } from '@/stores/sse-notifications';
import { useUsersStore } from '@/stores/users';
import { useNotificationsStore } from '@/stores/notifications';

export class RouterSseEvents {
  #eventSSEListeners;
  #watchingPaths;
  #users;

  #sseStore;
  #usersStore;
  #notificationStore;

  constructor() {
    this.#eventSSEListeners = [];
    this.#watchingPaths = [];
  }

  async getUsersForListener() {
    this.#users = this.#usersStore.getAllUsers({
      light: true,
      checkedCache: true
    });
  }

  setStore() {
    this.#sseStore = useSSEStore();
    this.#usersStore = useUsersStore();
    this.#notificationStore = useNotificationsStore();
  }

  removeListeners() {
    this.#notificationStore.removeAllUserActionNotified();
    this.#sseStore.removeAllSseNotified();

    this.#eventSSEListeners.forEach(el => el.close());

    this.#eventSSEListeners.length = 0;
  }

  updateListener(path?) {
    this.#matchPathActNotified(path);
    for (const wp of this.#watchingPaths) {
      const el = this.#createWatchSSEvent(wp);
      if (el) this.#eventSSEListeners.push(el);
    }
  }

  /**
   * Если перешли по пути ... подписываемся на события ...
   * @param {*} path
   * @returns
   */
  #matchPathActNotified(path) {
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

  #createWatchSSEvent(wp) {
    if (!wp) return null;
    const el = ReqSse(wp);

    el.onmessage = async ({ data }) => {
      if (!data || typeof data !== 'string') return;

      try {
        const { message, user_id } = JSON.parse(data);
        if (!user_id || !message) return;

        // Получаем пользователей
        await this.getUsersForListener();

        for (const item of this.#users) {
          if (item.id != user_id) continue;

          this.#sseStore.addSSeNotified({
            message,
            login: item?.login,
            id: v4()
          });
          break;
        }
      } catch (err) {
        console.error(err);
      }
    };

    return el;
  }
}
