<template>
  <Teleport to="body">
    <div
      ref="layer"
      class="notification-stack"
      aria-live="polite"
      aria-relevant="additions"
      :class="{ 'notification-stack_with-header': isNotApp }"
      :style="{ '--notification-count': messages.length || 1 }"
    >
      <YNotification
        v-for="message in messages"
        :key="message.pushKey"
        class="station-notification"
        role="status"
        :push-key="message.pushKey"
        :timeout="message.persistent ? 0 : 3"
        :type="types[message.type] ?? MessageTypeEnum.info"
        :title="message.title"
        :description="message.message"
        @close="dismiss(message.pushKey)"
        @toggle="onToggle($event, message.pushKey)"
      />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { MessageTypeEnum, PushNotification as YNotification } from '@pksep/yui';
import { useNotificationsStore } from '@/stores/notifications';
import type { IPushNotificationProps } from './interfaces/interfaces';

defineProps<IPushNotificationProps>();

const types: Record<string, MessageTypeEnum> = {
  i: MessageTypeEnum.info,
  w: MessageTypeEnum.warning,
  e: MessageTypeEnum.error,
  s: MessageTypeEnum.success
};

const notifications = useNotificationsStore();
const messages = computed(() => notifications.getUserActionNotified.slice(0, 4));
const layer = ref<HTMLElement | null>(null);

function dismiss(pushKey: number): void {
  const message = messages.value.find(item => item.pushKey === pushKey);
  if (message) notifications.removeUserActionNotified(message.id);
}

function onToggle(event: ToggleEvent, pushKey: number): void {
  if (event.newState === 'closed') dismiss(pushKey);
}

// Открытые popover расположены в верхнем слое браузера, вне обычного потока.
watch(
  [layer, () => messages.value.map(item => item.pushKey)],
  (_, __, onCleanup) => {
    if (!layer.value) return;
    const cards = Array.from(
      layer.value.querySelectorAll<HTMLElement>(':scope > [popover]')
    );
    if (!cards.length) return;

    const positionCards = (): void => {
      let offset = 0;
      for (const card of cards) {
        card.style.setProperty('--notification-offset', offset + 'px');
        offset += card.getBoundingClientRect().height + 5;
      }
    };

    const observer = new ResizeObserver(positionCards);
    for (const card of cards) {
      card
        .querySelector('button')
        ?.setAttribute('aria-label', 'Закрыть уведомление');
      observer.observe(card);
    }
    positionCards();
    onCleanup(() => observer.disconnect());
  },
  { flush: 'post', immediate: true }
);
</script>

<style scoped>
.notification-stack {
  --notification-top: 15px;
  --notification-inset: 15px;
}

.notification-stack_with-header {
  --notification-top: calc(var(--desktop-header-height, 40px) + 8px);
}

.station-notification.push-notification-yui-kit_info {
  --text-brand: inherit;
}

.station-notification[popover] {
  position: fixed;
  inset: calc(var(--notification-top) + var(--notification-offset, 0px))
    var(--notification-inset) auto auto;
  margin: 0;
  width: fit-content;
  min-width: min(320px, calc(100vw - 2 * var(--notification-inset)));
  max-width: min(800px, calc(100vw - 2 * var(--notification-inset)));
  max-height: calc(
    (100dvh - var(--notification-top) - var(--notification-inset) + 5px) /
      var(--notification-count) - 5px
  );
  overflow: auto;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .notification-stack {
    --notification-inset: 8px;
  }
}
</style>
