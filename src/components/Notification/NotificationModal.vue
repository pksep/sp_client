<template>
  <ModalRight
    class="notification-modal"
    aria-labelledby="system-message-inbox-title"
    data-testid="NotificationModal"
    :open="open"
    @unmount-close="emit('close')"
  >
    <template #header>
      <div class="modal-right__header">
        <div
          class="base-title modal-right__title"
          data-testid="NotificationModal-Main-Title"
        >
          <h3 id="system-message-inbox-title" class="base-title__title">
            Системные сообщения
          </h3>
        </div>
        <YButton
          size="small"
          class="modal-right__button"
          type="ghost"
          aria-label="Закрыть системные сообщения"
          data-testid="NotificationModal-Main-CloseButton"
          @click="emit('close')"
        >
          <YIcon name="cross-small" />
        </YButton>
      </div>
    </template>
    <YBaseFilter
      v-model="severity"
      data-testid="NotificationModal-SeverityFilter"
      default-option="Все типы"
      title="Тип сообщения"
      :options="severityOptions"
    />
    <div
      v-if="loading && !inbox.items.length"
      class="notification-modal__loading"
    >
      <YLoader />
    </div>
    <div
      v-else-if="!error && !inbox.items.length"
      class="notification-modal__empty"
      data-testid="NotificationModal-Empty"
    >
      Системных сообщений пока нет
    </div>
    <div v-if="inbox.items.length" class="notification-modal__content">
      <TransitionGroup
        name="list"
        tag="div"
        class="notification-modal__list"
        data-testid="NotificationModal-List"
      >
        <NotificationMessage
          v-for="item in visibleItems"
          :key="item.id"
          :can-open="!auth.isObserver && !!item.createdAt"
          :notification="item"
          @open="openMessage(item)"
          @read="inbox.markRead(item)"
        />
        <div
          v-if="visibleItems.length < filteredItems.length"
          key="load-more"
          ref="sentinel"
          class="notification-modal__load-more-trigger"
        />
      </TransitionGroup>
    </div>
    <template #bottom>
      <div
        class="short-information__buttons center_block"
        data-testid="NotificationModal-Buttons"
      >
        <YButton
          class="short-information__button"
          type="outline"
          data-testid="NotificationModal-Buttons-Close"
          @click="emit('close')"
          >Закрыть</YButton
        >
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import ModalRight from '@/UI/ModalRight.vue';
import {
  loadSystemMessageHistory,
  severityLabels,
  type PopupMessage,
  type Severity
} from '@/api/system-messages';
import { useAuthStore } from '@/stores/auth';
import { useMonitorMessages } from '@/stores/monitor-messages';
import { showMessage } from '@/utils';
import { useSystemMessageInbox } from '@/stores/system-message-inbox';
import NotificationMessage from './NotificationMessage.vue';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();
const inbox = useSystemMessageInbox();
const auth = useAuthStore();
const router = useRouter();
const monitor = useMonitorMessages();
const loading = ref(false);
const error = ref(false);
const pageSize = 30;
const limit = ref(pageSize);
const severity = ref<Severity | 'all'>('all');
const severityOptions = [
  { key: 'all', value: 'Все типы' },
  ...Object.entries(severityLabels).map(([key, value]) => ({ key, value }))
];

const filteredItems = computed(() =>
  severity.value === 'all'
    ? inbox.ordered
    : inbox.ordered.filter(item => item.severity === severity.value)
);

const visibleItems = computed(() => filteredItems.value.slice(0, limit.value));
const sentinel = ref<HTMLElement | null>(null);
let request: AbortController | undefined;

async function openMessage(item: PopupMessage): Promise<void> {
  if (auth.isObserver || !item.createdAt) return;

  const at = Date.parse(item.createdAt);
  if (!Number.isFinite(at)) {
    showMessage('', 'Не удалось определить время сообщения', 'e');
    return;
  }

  if (router.currentRoute.value.name !== 'monitoring') {
    await router.push({ name: 'monitoring' });
    if (router.currentRoute.value.name !== 'monitoring') return;
  }

  monitor.pendingMessage = { id: item.id, at };
  emit('close');
  void inbox.markRead(item);
}

async function refresh(): Promise<void> {
  request?.abort();
  const controller = new AbortController();
  const token = auth.getAuth?.token;
  request = controller;
  error.value = false;
  loading.value = true;
  try {
    const items = await loadSystemMessageHistory(controller.signal);
    if (!controller.signal.aborted && auth.getAuth?.token === token) {
      inbox.merge(items);
    }
  } catch {
    if (!controller.signal.aborted && auth.getAuth?.token === token) {
      error.value = true;
      showMessage('', 'Не удалось загрузить системные сообщения', 'e');
    }
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}

watch(
  () => props.open,
  open => {
    request?.abort();
    if (open) {
      severity.value = 'all';
      limit.value = pageSize;
      void refresh();
    }
  },
  { immediate: true, flush: 'sync' }
);

watch(severity, () => {
  limit.value = pageSize;
});

watch(
  [sentinel, () => props.open],
  ([element, open], _, onCleanup) => {
    if (!element || !open) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) limit.value += pageSize;
      },
      { rootMargin: '50px' }
    );
    observer.observe(element);
    onCleanup(() => observer.disconnect());
  },
  { flush: 'post' }
);

onBeforeUnmount(() => request?.abort());
</script>

<style scoped>
.notification-modal.modal-yui-kit_right {
  min-width: min(587px, 100vw);
  max-width: 100vw;
  border-right: 0.5px solid transparent;
}
@media (max-width: 587px) {
  .notification-modal.modal-yui-kit_right {
    width: 100vw;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
  }
  .notification-modal :deep(.modal-yui-kit__modal-content) {
    width: 100%;
    min-width: 0;
    max-width: 100%;
  }
}
.notification-modal :deep(.modal-right__content) {
  height: 100%;
}
.notification-modal :deep(.modal-right__main) {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}
.notification-modal :deep(.modal-right__bottom) {
  background: var(--surface-input-primary);
  border: 0.5px solid var(--border-table);
}
.modal-right__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.base-title {
  display: flex;
  align-items: center;
  gap: 5px;
}
.base-title__title {
  margin: 0;
  font-size: 20px;
  line-height: 100%;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--text-primary);
}
.modal-right__button:not(:hover):not(:active) {
  color: var(--text-secondary);
}
button.short-information__button {
  padding: 16.5px 13px;
}
.notification-modal__content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.notification-modal__list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.notification-modal__load-more-trigger {
  height: 1px;
  flex: none;
  order: 2;
  pointer-events: none;
  opacity: 0;
}
.notification-modal__loading,
.notification-modal__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}
</style>
