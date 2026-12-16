<template>
  <section
    ref="card"
    :popover="supportsPopover ? 'manual' : undefined"
    class="notification-push-message"
    :role="notification.severity === 'emergency' ? 'alert' : 'status'"
    :data-testid="'NotificationPushMessage-' + notification.id"
  >
    <NotificationMessage
      popup
      :notification="notification"
      :can-open="!auth.isObserver && !!notification.createdAt"
      :busy="inbox.reading.has(notification.id)"
      @read="inbox.markRead(notification)"
      @open="openMessage(notification)"
      @close="emit('close')"
    />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { PopupMessage } from '@/api/system-messages';
import { useAuthStore } from '@/stores/auth';
import { useSystemMessageInbox } from '@/stores/system-message-inbox';
import NotificationMessage from './NotificationMessage.vue';
import { useOpenSystemMessage } from './use-open-system-message';

defineProps<{ notification: PopupMessage }>();
const emit = defineEmits<{ close: [] }>();

const auth = useAuthStore();
const inbox = useSystemMessageInbox();
const openMessage = useOpenSystemMessage();
const card = ref<HTMLElement | null>(null);
const supportsPopover = typeof HTMLElement.prototype.showPopover === 'function';

onMounted(() => {
  if (supportsPopover) card.value?.showPopover();
});
</script>

<style scoped>
.notification-push-message {
  border: none;
  padding: 0;
  background: var(--surface-overlay);
  color: var(--text-primary);
  border-radius: 10px;
  box-shadow: 0 4px 20px rgb(0 0 0 / 14%);
  z-index: 1111112;
}
</style>
