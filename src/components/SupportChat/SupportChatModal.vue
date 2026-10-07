<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch
} from 'vue';
import { getSupportSession } from '@/api/support';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { createUuid } from '@/utils/uuid';
import type { SupportWidgetSession } from './interfaces';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();
const session = shallowRef<SupportWidgetSession>();
const frame = ref<HTMLIFrameElement>();
const frameUrl = ref('');
const instance = ref('');
const loading = ref(false);
const initialized = ref(false);
const connected = ref(false);
const savedDraft = shallowRef<Record<string, unknown>>();
let widgetWindow: Window | null = null;
let request: AbortController | undefined;
let revision = 0;
let frameTimeout: ReturnType<typeof setTimeout> | undefined;

const widgetOrigin = computed(() =>
  session.value ? new URL(session.value.widgetUrl).origin : ''
);

const closeWithError = (message: string): void => {
  if (!props.open) return;

  revision += 1;
  request?.abort();
  clearTimeout(frameTimeout);
  loading.value = false;
  connected.value = false;
  frameUrl.value = '';
  initialized.value = false;
  showMessage('', message, 'e');
  emit('close');
};

/** Секрет подключения остаётся на сервере; токен переписки передаётся только окну виджета. */
const connect = async (): Promise<void> => {
  if (loading.value) return;

  loading.value = true;
  connected.value = false;
  initialized.value = false;
  frameUrl.value = '';
  clearTimeout(frameTimeout);
  request = new AbortController();
  const current = ++revision;

  try {
    const result = await getSupportSession(request.signal);

    if (current !== revision) return;

    const previous = session.value;

    if (
      previous &&
      (previous.siteId !== result.siteId ||
        previous.serviceUrl !== result.serviceUrl)
    )
      savedDraft.value = undefined;

    clearTimeout(frameTimeout);
    const url = new URL(result.widgetUrl);
    instance.value = createUuid();
    url.hash = new URLSearchParams({
      instance: instance.value,
      parentOrigin: location.origin,
      mode: 'support'
    }).toString();
    session.value = result;
    initialized.value = false;
    connected.value = false;
    frameUrl.value = url.href;
    frameTimeout = setTimeout((): void => {
      if (!connected.value)
        closeWithError(
          'Не удалось подключиться к поддержке. Попробуйте открыть чат ещё раз.'
        );
    }, 15000);
  } catch (cause: unknown) {
    if (current !== revision) return;

    closeWithError(
      cause instanceof Error && !(cause instanceof TypeError)
        ? cause.message
        : 'Не удалось подключиться к поддержке. Попробуйте открыть чат ещё раз.'
    );
  } finally {
    if (current === revision) loading.value = false;
  }
};

const receive = (event: MessageEvent<unknown>): void => {
  if (
    !session.value ||
    event.source !== widgetWindow ||
    event.origin !== widgetOrigin.value ||
    !event.data ||
    typeof event.data !== 'object'
  )
    return;

  const message = event.data as Record<string, unknown>;

  if (message.instance !== instance.value) return;

  if (
    message.type === 'sep-manager:ready' &&
    props.open &&
    !initialized.value
  ) {
    initialized.value = true;
    frame.value?.contentWindow?.postMessage(
      {
        type: 'sep-manager:init',
        instance: instance.value,
        options: {
          siteId: session.value.siteId,
          serviceUrl: session.value.serviceUrl,
          widgetUrl: session.value.widgetUrl,
          supportSessionToken: session.value.sessionToken,
          supportDraft: savedDraft.value,
          source: {
            pageUrl: location.origin + location.pathname,
            title: document.title.slice(0, 200),
            referrerOrigin: ''
          }
        }
      },
      widgetOrigin.value
    );
  } else if (
    message.type === 'sep-manager:draft' &&
    message.draft &&
    typeof message.draft === 'object'
  ) {
    const draft = message.draft as Record<string, unknown>;

    if (
      typeof draft.draft !== 'string' ||
      draft.draft.length > 200000 ||
      !Array.isArray(draft.files) ||
      draft.files.length > 20 ||
      !Array.isArray(draft.uploaded) ||
      draft.uploaded.length > 20
    )
      return;

    savedDraft.value = {
      draft: draft.draft,
      files: draft.files,
      operationId: draft.operationId,
      operationHtml: draft.operationHtml,
      uploaded: draft.uploaded
    };
  } else if (message.type === 'sep-manager:state' && props.open) {
    if (message.mode === 'panel') {
      connected.value = true;
      clearTimeout(frameTimeout);
    } else if (message.mode === 'hidden' && connected.value) {
      closeWithError(
        'Связь с поддержкой прервалась. Попробуйте открыть чат ещё раз.'
      );
    }
  } else if (message.type === 'sep-manager:close') emit('close');
};

watch(
  frame,
  (element): void => {
    if (!element) return;

    widgetWindow = element.contentWindow;
    initialized.value = false;
    connected.value = false;
  },
  { flush: 'post' }
);

watch(
  () => props.open,
  (open): void => {
    if (open) void connect();
    else if (loading.value) {
      revision += 1;
      request?.abort();
      loading.value = false;
    }
  },
  { immediate: true }
);

onMounted((): void => window.addEventListener('message', receive));

onBeforeUnmount((): void => {
  revision += 1;
  request?.abort();
  clearTimeout(frameTimeout);
  window.removeEventListener('message', receive);
});
</script>

<template>
  <ModalRight
    class="support-chat-modal"
    data-testid="SupportChat-Modal"
    height="100dvh"
    position="right"
    width="min(520px, 100vw)"
    :loader="loading || Boolean(frameUrl && !connected)"
    :open="open"
    @unmount-close="emit('close')"
  >
    <template #title>Поддержка</template>

    <section aria-label="Поддержка" class="support-chat-modal__window">
      <iframe
        v-if="frameUrl"
        :key="instance"
        ref="frame"
        allow="clipboard-write"
        class="support-chat-modal__frame"
        data-testid="SupportChat-Frame"
        referrerpolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads"
        title="Переписка с поддержкой"
        :src="frameUrl"
        @error="
          closeWithError(
            'Не удалось загрузить чат поддержки. Попробуйте открыть его ещё раз.'
          )
        "
      />
    </section>
  </ModalRight>
</template>

<style scoped>
.support-chat-modal {
  max-width: 100vw;
  max-height: 100dvh;
  overflow: hidden;
}

.support-chat-modal :deep(.modal-yui-kit__modal-content),
.support-chat-modal :deep(.modal-right__content) {
  width: 100%;
  height: 100%;
}

.support-chat-modal :deep(.modal-right__content) {
  padding: 0;
}

.support-chat-modal :deep(.modal-right__main) {
  flex: 1;
  min-height: 0;
  gap: 0;
}

.support-chat-modal :deep(.modal-right__title) {
  flex-shrink: 0;
  padding: var(--modal-right-vertical-padding)
    var(--modal-right-horizontal-padding) 15px;
}

.support-chat-modal__window {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  flex: 1;
}

.support-chat-modal__frame {
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 0;
}
</style>
