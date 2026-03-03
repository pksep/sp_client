import { wsPathsOn } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useSocketStore = defineStore('socket', {
  state: () => ({
    _socketOptions: {
      user_id: null
    },

    _socket: null
  }),
  getters: {
    getSocket: state => state._socket
  },
  actions: {
    stateWatching(cb) {
      const interval_id = setInterval(() => {
        if (this._socket) {
          clearInterval(interval_id);
          return cb(true);
        }
      }, 1000);
    },
    connectedUsersWs(cb) {
      this.stateWatching(bools => {
        if (bools) {
          const path = wsPathsOn.CONNECTED_USERS_(this._socketOptions.user_id);

          return cb({
            on: this._socket.on,
            path
          });
        }
      });
    },
    /**
     * Отправляем сообщение серверу
     * @param {*} param1
     * @returns
     */
    sendWs({ path, data }) {
      this.stateWatching(bools => {
        if (bools) {
          this._socket.emit(path, {
            body: JSON.stringify(data)
          });
        }
      });
    },
    onMessageWs(cb) {
      this.stateWatching(bools => {
        if (bools) {
          const path = wsPathsOn.ON_MESSAGE_(this._socketOptions.user_id);

          return cb({
            on: this._socket.on,
            path
          });
        }
      });
    },
    /**
     * @todo удалить. нигде не используется
     * @date 20.05.2024
     */
    socketConnect({ socket, user_id }) {
      if (!socket) return false;

      this._socket = socket;
      this._socketOptions.user_id = user_id;
      // запускаем слушателей
    }
  }
});
