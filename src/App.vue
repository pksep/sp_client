<template>
  <div :inert="connectionStore.isBlocking && !desktop ? true : undefined">
    <HeadersNav
      v-if="desktop || state.renderApplication"
      :window-only="
        !state.renderApplication || (desktop && connectionStore.isBlocking)
      "
      @exit="unAuth"
    />
  </div>
  <PushNotification :is-not-app="desktop || state.renderApplication" />
  <div :inert="connectionStore.isBlocking ? true : undefined">
    <div v-if="state.renderApplication" id="nav">
      <div class="container">
        <YBreadCrumbs
          v-if="breadcrumbs"
          :key="route.path"
          :items="breadcrumbs"
          @click="routesSelect"
        />
        <Suspense>
          <template #default>
            <FactorySettingsGate
              v-if="route.meta.factorySettings"
              :key="JSON.stringify([route.name, authStore.getAuth?.token])"
            >
              <router-view />
            </FactorySettingsGate>
            <router-view
              v-else
              :key="route.name === 'auto-mode' ? route.fullPath : undefined"
            />
          </template>
          <template #fallback>
            <Loader />
          </template>
        </Suspense>
      </div>
    </div>
    <template v-if="!state.renderApplication">
      <Authorization :class="{ 'desktop-login': desktop }" />
    </template>
  </div>
  <ModalConfirm
    v-if="updates.promptOpen"
    :open="true"
    data-testid="DesktopUpdate-Install"
    cancel-label="Позже"
    :confirm-label="updates.phase === 'installed' ? 'Перезапустить' : 'Установить'"
    width="min(440px, calc(100vw - 32px))"
    @unmount-close="updates.promptOpen = false"
    @unmount-confirm="updates.installUpdate"
  >
    <template #title>Обновление Smart Press {{ updates.version }}</template>
    {{ updates.phase === 'installed'
      ? 'Обновление установлено. Перезапустить приложение сейчас?'
      : 'Новая версия скачана. Установить её и перезапустить приложение?' }}
  </ModalConfirm>
</template>
<script setup lang="ts">
import ModalConfirm from '@/UI/ModalConfirm.vue';
import FactorySettingsGate from '@/views/Settings/components/FactorySettingsGate.vue';
import { useDesktopUpdateStore } from '@/stores/desktop-update';
import { isDesktopApp } from '@/utils/desktop';
import '@/assets/style/style.css';
import HeadersNav from '@/UI/HeaderNav.vue';
import Authorization from '@/views/Authorization';
import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue';
import { listenForMessages } from '@/api/system-messages';
import { useSystemMessageInbox } from '@/stores/system-message-inbox';
import { useNotificationsStore } from '@/stores/notifications';
import PushNotification from '@/UI/PushNotification';
import { useAuthStore } from '@/stores/auth';
import { RouteLocation, useRoute, useRouter } from 'vue-router';
import { BreadcrumbsType } from '@/UI/types/breadcrumbs';
import { useNavigationStore } from './stores/navigation';
import { useGlobalStore } from '@/stores/global';
import { closeActiveWorkModeSession } from '@/router/index';
import { useMonitorMessages } from '@/stores/monitor-messages';
import { useBackendConnectionStore } from '@/stores/backend-connection';
import { showMessage } from '@/utils';

const authStore = useAuthStore();
const desktop = isDesktopApp();
const route = useRoute();
const router = useRouter();
const navigationStore = useNavigationStore();
const globalStore = useGlobalStore();
const connectionStore = useBackendConnectionStore();
const updates = useDesktopUpdateStore();
const notifications = useNotificationsStore();
const monitorMessages = useMonitorMessages();
const inbox = useSystemMessageInbox();
const notificationTypes = {
  info: 'i',
  warning: 'w',
  emergency: 'e',
  success: 's'
} as const;

watch(
  () => authStore.getAuth?.id,
  () => notifications.removeAllUserActionNotified(),
  { flush: 'sync' }
);

watch(
  () => authStore.getAuth?.token,
  (token, _previous, onCleanup) => {
    inbox.$reset();
    monitorMessages.reset();
    if (!token) return;

    const controller = new AbortController();
    onCleanup(() => controller.abort());
    inbox.syncReadUpdates(authStore.getAuth.id, controller.signal);
    void listenForMessages(
      controller.signal,
      popup => {
        inbox.merge([popup]);
        monitorMessages.append([{
          ...popup,
          source: 'system',
          createdAt: popup.createdAt ?? new Date().toISOString()
        }]);
        const alert = popup.severity === 'emergency' || popup.severity === 'warning';
        if (alert && inbox.items.some(item => item.id === popup.id && item.isRead)) return;

        notifications.addUserActionNotified(
          {
            id: 'system:' + popup.id,
            title: popup.title,
            message: popup.description,
            type: notificationTypes[popup.severity]
          },
          true,
          alert ? popup : undefined
        );
      },
      items => inbox.merge(items)
    );
  },
  { immediate: true, flush: 'sync' }
);

watch(() => connectionStore.status, (status, previous): void => {
  if (status === 'offline') {
    notifications.addUserActionNotified({
      id: 'backend-connection',
      title: 'Связь с сервером',
      message: 'Нет связи с сервером. Восстанавливаем соединение.',
      type: 'w'
    });
  } else if (previous === 'offline' && (status === 'recovering' || status === 'online')) {
    notifications.addUserActionNotified({
      id: 'backend-connection',
      title: 'Связь с сервером',
      message: status === 'recovering'
        ? 'Связь с сервером восстановлена. Обновляем страницу.'
        : 'Связь с сервером восстановлена.',
      type: 's'
    });
  }
});

const updateCheckIntervalMs = 6 * 60 * 60 * 1000;
let updateTimer: number | undefined;
let initialUpdateTimer: number | undefined;

onMounted((): void => {
  connectionStore.start();
  if (isDesktopApp()) {
    // Let the first view and the backend connection settle before checking releases.
    initialUpdateTimer = window.setTimeout(updates.checkForUpdate, 15000);
    updateTimer = window.setInterval(updates.checkForUpdate, updateCheckIntervalMs);
  }
});

onBeforeUnmount((): void => {
  window.clearTimeout(initialUpdateTimer);
  window.clearInterval(updateTimer);
  connectionStore.stop();
});

const state = reactive({
  renderApplication: computed(
    () => authStore.getAuth && route.path !== '/oidc'
  ),
  isCollapsed: computed(() => globalStore.getCollapsedMenu)
});

const breadcrumbs = computed<BreadcrumbsType>(() => getBreadCrumbs(route));

const getBreadCrumbs = (route: RouteLocation): BreadcrumbsType => {
  const routesWithBreadcrumbs = route.matched.filter(m => m.meta?.title);

  const firstItem = {
    title: 'Главная',
    path: '/'
  };
  if (route.path === '/') {
    const defaultItem = [firstItem];
    return defaultItem;
  }

  const items = routesWithBreadcrumbs.map(route => ({
    title: route.meta.title,
    path: route.path
  }));

  const result = [firstItem, ...items];
  navigationStore.setCacheBreadcrumbs(result);

  return result;
};

const routesSelect = item => {
  router.push(item);
};

const unAuth = async (): Promise<void> => {
  try {
    await closeActiveWorkModeSession();
    await authStore.logout();
    await router.push('/');
  } catch (error) {
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось завершить сеанс',
      'e'
    );
  }
};
</script>

<style src="@vueform/multiselect/themes/default.css"></style>
<style>
:root:fullscreen,
:root::backdrop {
  background-color: var(--white, #fff);
}

:root {
  --desktop-header-height: 40px;
}

.btn-sub-group {
  display: flex;
  gap: 10px;
}

h3 {
  font-weight: unset;
  font-size: 21px;
}

.operation-block {
  display: flex;
  flex-wrap: wrap;
}

table {
  border: 1px solid #d3d3d3;
  border-collapse: collapse;
  font-size: 16px;
}

th {
  border: 1px solid #d3d3d3;
  padding: 6px;
}

td {
  border: 1px solid #d3d3d3;
  padding: 5px;
  white-space: pre-wrap;
}

option {
  white-space: pre-wrap;
}

button {
  cursor: pointer;
  height: 25px;
  padding: 5px;
  border-radius: 5px;
  border: 1px solid #d3d3d3;
}

a {
  text-decoration: none;
  color: #000 !important;
}

.container {
  margin-left: 15px;
  margin-right: 15px;
}

.block {
  padding: 20px;
  border-radius: 5px;
  background-color: var(--background-light-color);
}

input:where(:not(.checkbox-yui-kit)) {
  border-radius: 5px;
  border: 1px solid #d3d3d3;
  padding: 5px;
  width: max-content;
}

input[type='checkbox']:where(:not(.checkbox-yui-kit)) {
  padding: 0;
}

.fullName-yui-kit {
  z-index: 10 !important;
}
</style>
