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
import type { SupportWidgetSession } from './interfaces';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();
const session = shallowRef<SupportWidgetSession>();
const frame = ref<HTMLIFrameElement>();
const frameUrl = ref('');
const instance = ref('');
const loading = ref(false);
const initialized = ref(false);
const error = ref('');
const savedDraft = shallowRef<Record<string, unknown>>();
let widgetWindow: Window | null = null;
let request: AbortController | undefined;
let revision = 0;
let frameTimeout: ReturnType<typeof setTimeout> | undefined;

const widgetOrigin = computed(() =>
  session.value ? new URL(session.value.widgetUrl).origin : ''
);

/** Секрет подключения остаётся на сервере; токен переписки передаётся только окну виджета. */
const connect = async (): Promise<void> => {
  if (loading.value) return;

  loading.value = true;
  error.value = '';
  request = new AbortController();
  const current = ++revision;

  try {
    const result = await getSupportSession(request.signal);

    if (current !== revision) return;

    const previous = session.value;

    // Продлеваем доступ; пока прежнее окно ещё открыто, его не перезагружаем.
    if (
      previous &&
      frameUrl.value &&
      initialized.value &&
      frame.value?.contentWindow &&
      previous.sessionToken === result.sessionToken &&
      previous.siteId === result.siteId &&
      previous.widgetUrl === result.widgetUrl &&
      previous.serviceUrl === result.serviceUrl
    )
      return;

    if (
      previous &&
      (previous.siteId !== result.siteId ||
        previous.serviceUrl !== result.serviceUrl)
    )
      savedDraft.value = undefined;

    clearTimeout(frameTimeout);
    const url = new URL(result.widgetUrl);
    instance.value = crypto.randomUUID();
    url.hash = new URLSearchParams({
      instance: instance.value,
      parentOrigin: location.origin,
      mode: 'support'
    }).toString();
    session.value = result;
    initialized.value = false;
    frameUrl.value = url.href;
    frameTimeout = setTimeout((): void => {
      if (!initialized.value)
        error.value = 'Виджет поддержки не загрузился. Попробуйте ещё раз.';
    }, 15000);
  } catch (cause: unknown) {
    if (current !== revision) return;

    error.value =
      cause instanceof Error ? cause.message : 'Не удалось открыть поддержку';
  } finally {
    if (current === revision) loading.value = false;
  }
};

/** Повтор подключения не отправляет сообщения и сохраняет постоянную переписку. */
const retry = (): void => {
  clearTimeout(frameTimeout);
  session.value = undefined;
  frameUrl.value = '';
  void connect();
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

  if (message.type === 'sep-manager:ready' && !initialized.value) {
    initialized.value = true;
    clearTimeout(frameTimeout);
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
  } else if (message.type === 'sep-manager:close') emit('close');
};

watch(
  frame,
  (element): void => {
    if (!element) return;

    widgetWindow = element.contentWindow;
    initialized.value = false;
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
  <YModal
    class="support-chat-modal"
    data-testid="SupportChat-Modal"
    height="100dvh"
    position="right"
    width="min(520px, 100vw)"
    :open="open"
    @close="emit('close')"
  >
    <section aria-label="Поддержка" class="support-chat-modal__window">
      <header class="support-chat-modal__header">
        <h3>Поддержка</h3>
        <button
          aria-label="Закрыть чат поддержки"
          class="support-chat-modal__close"
          type="button"
          @click="emit('close')"
        >
          ×
        </button>
      </header>
      <div
        v-if="loading && !frameUrl"
        class="support-chat-modal__status"
        role="status"
      >
        Подключаем поддержку…
      </div>
      <div
        v-if="error"
        role="alert"
        :class="
          frameUrl && initialized
            ? 'support-chat-modal__notice'
            : 'support-chat-modal__status'
        "
      >
        <p>{{ error }}</p>
        <YButton size="small" @click="retry">Попробовать ещё раз</YButton>
      </div>
      <iframe
        v-if="frameUrl"
        ref="frame"
        allow="clipboard-write"
        class="support-chat-modal__frame"
        data-testid="SupportChat-Frame"
        referrerpolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads"
        title="Переписка с поддержкой"
        :src="frameUrl"
      />
    </section>
  </YModal>
</template>

<style scoped>
.support-chat-modal {
  max-width: 100vw;
  max-height: 100dvh;
}

.support-chat-modal__window {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.support-chat-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px;
  border-bottom: 1px solid var(--border-color, #e9edf4);
}

.support-chat-modal__header h3 {
  margin: 0;
  font-size: 20px;
}

.support-chat-modal__close {
  border: 0;
  background: transparent;
  padding: 0;
  width: 32px;
  height: 32px;
  font-size: 28px;
  cursor: pointer;
}

.support-chat-modal__frame {
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 0;
}

.support-chat-modal__status {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  flex: 1;
  padding: 24px;
  text-align: center;
}

.support-chat-modal__notice {
  padding: 12px 20px;
  font-size: 14px;
}
</style>
