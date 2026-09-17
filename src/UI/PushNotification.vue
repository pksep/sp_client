<template>
  <Teleport to="body">
    <TransitionGroup
      v-if="messages.length"
      aria-atomic="false"
      aria-live="polite"
      class="app-notification-layer"
      name="app-notification"
      tag="div"
      :class="{
        'app-notification-layer--with-header': props.isNotApp
      }"
    >
      <article
        v-for="message in messages"
        :key="message.id"
        class="app-notification"
        data-testid="Notification"
        role="status"
        :class="`app-notification--${getMessageType(message.type)}`"
      >
        <div
          class="app-notification__content"
          data-testid="Notification-Notification"
        >
          <YIcon
            aria-hidden="true"
            class="app-notification__icon"
            :height="24"
            :name="getMessageIcon(message.type)"
            :width="24"
          />
          <h4
            class="app-notification__title"
            data-testid="Notification-Notification-Title"
          >
            {{ message.title || getMessageTitle(message.type) }}
          </h4>
          <span
            class="app-notification__description"
            data-testid="Notification-Notification-Description"
          >
            {{ message.message }}
          </span>
        </div>

        <button
          aria-label="Закрыть уведомление"
          class="app-notification__close"
          data-testid="Notification-Notification-Button"
          type="button"
          @click.stop="destroy(message.id)"
        >
          <YIcon
            aria-hidden="true"
            name="cross-small"
            :height="16"
            :width="16"
          />
        </button>
      </article>
    </TransitionGroup>
  </Teleport>
</template>

<script setup lang="ts">
import { IconNameEnum } from '@pksep/yui';
import { computed } from 'vue';
import { useNotificationsStore } from '@/stores/notifications';
import type { IPushNotificationProps } from './interfaces/interfaces';

type NotificationType = 'success' | 'warning' | 'error' | 'info';

const notificationsStore = useNotificationsStore();
const props = withDefaults(defineProps<IPushNotificationProps>(), {
  isNotApp: false
});

const messages = computed(() => notificationsStore.getUserActionNotified);

const destroy = (id: string | number): void => {
  notificationsStore.removeUserActionNotified(id);
};

const getMessageType = (type: string): NotificationType => {
  switch (type) {
    case 'w':
      return 'warning';
    case 'e':
      return 'error';
    case 's':
      return 'success';
    default:
      return 'info';
  }
};

const getMessageTitle = (type: string): string => {
  switch (getMessageType(type)) {
    case 'warning':
      return 'Предупреждение';
    case 'error':
      return 'Ошибка';
    case 'success':
      return 'Успешно';
    default:
      return 'Уведомление';
  }
};

const getMessageIcon = (type: string): IconNameEnum => {
  switch (getMessageType(type)) {
    case 'warning':
      return IconNameEnum.alertTriangle;
    case 'error':
      return IconNameEnum.exitCircle;
    case 'success':
      return IconNameEnum.checkbox;
    default:
      return IconNameEnum.info;
  }
};
</script>

<style scoped>
.app-notification-layer {
  position: fixed;
  z-index: 2147483647;
  top: 15px;
  right: 15px;
  display: grid;
  gap: 5px;
  justify-items: end;
  width: min(800px, calc(100vw - 30px));
  max-height: calc(100vh - 30px);
  overflow: hidden;
  pointer-events: none;
  font-family: 'Inter Variable', Avenir, Helvetica, Arial, sans-serif;
  contain: layout paint style;
  isolation: isolate;
}

.app-notification-layer--with-header {
  top: 68px;
  max-height: calc(100vh - 83px);
}

.app-notification {
  --notification-accent: var(--primary-color, #3f73e0);

  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  width: fit-content;
  min-width: min(320px, 100%);
  max-width: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  color: var(--text-color, #1d2433);
  background: var(--white, #fff);
  border: 0;
  border-bottom: 2px solid var(--notification-accent);
  border-radius: 8px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);
  pointer-events: none;
}

.app-notification--success {
  --notification-accent: var(--success-color, #2c9b00);
}

.app-notification--warning {
  --notification-accent: var(--orange4, #ffa700);
}

.app-notification--error {
  --notification-accent: var(--error-color, #ee0000);
}

.app-notification__content {
  display: grid;
  grid-template-areas:
    'icon title'
    'icon description';
  grid-template-columns: 24px minmax(0, 1fr);
  gap: 5px 15px;
  align-items: center;
  min-width: 0;
  padding: 20px 10px 18px 15px;
}

.app-notification__icon {
  grid-area: icon;
  width: 24px;
  height: 24px;
  color: var(--notification-accent);
}

.app-notification__title {
  grid-area: title;
  margin: 0;
  overflow-wrap: anywhere;
  font-weight: 700;
  font-size: 14px;
}

.app-notification__description {
  grid-area: description;
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 12px;
}

.app-notification__close {
  align-self: start;
  display: grid;
  place-items: center;
  width: 32px;
  min-width: 32px;
  height: 32px;
  margin: 4px;
  padding: 0;
  color: currentColor;
  background: transparent;
  border: 0;
  border-radius: 6px;
  font-size: 24px;
  line-height: 1;
  pointer-events: auto;
}

.app-notification__close:hover,
.app-notification__close:focus-visible {
  background: rgb(0 0 0 / 6%);
  outline: none;
}

.app-notification-enter-active,
.app-notification-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.app-notification-enter-from,
.app-notification-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

@media (width <= 640px) {
  .app-notification-layer {
    right: 8px;
    width: calc(100vw - 16px);
  }
}
</style>
