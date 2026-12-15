<template>
  <header class="header" :class="{ 'header--desktop': desktop }" data-testid="Header">
    <img
      alt="Smart Press"
      class="header__app-icon"
      :src="appIcon"
      draggable="false"
      width="20"
      height="20"
    />
    <span
      v-if="localDesktop"
      class="header__beta"
      data-testid="Header-Beta"
      data-tauri-drag-region
    >БЕТА</span>
    <HeaderQuickAccess v-if="!windowOnly" />
    <div
      class="header__space"
      :data-tauri-drag-region="desktop ? '' : undefined"
    >
      <HeaderResources v-if="desktop" class="header__resources" />
    </div>
    <button
      v-if="
        desktop && (updates.phase === 'ready' || updates.phase === 'installed')
      "
      aria-haspopup="dialog"
      class="header__update"
      data-testid="Header-Update"
      type="button"
      :aria-label="updateLabel"
      :title="`${updateLabel} · Smart Press ${updates.version}`"
      @click="updates.promptOpen = true"
    >
      <span class="header__update-label">{{ updateLabel }}</span>
      <YIcon aria-hidden="true" class="header__update-icon" name="refresh" />
    </button>
    <HeaderFullscreen />
    <div
      v-if="!windowOnly"
      class="header__user-menu"
      data-testid="Header-UserMenu"
    >
      <button
        aria-label="Открыть поддержку"
        class="header__icon"
        data-testid="Header-UserMenu-Message"
        title="Поддержка"
        type="button"
        @click="openSupport"
      >
        <YIcon name="message" />
      </button>
      <button
        aria-haspopup="dialog"
        aria-label="Системные сообщения"
        class="header__icon notification"
        data-testid="Header-UserMenu-Notification"
        title="Системные сообщения"
        type="button"
        :aria-expanded="state.notificationModalOpen"
        @click="state.notificationModalOpen = true"
      >
        <YIcon name="notification" />
        <span v-if="inbox.unreadCount" class="notification__badge">
          {{ inbox.unreadCount > 9 ? '9+' : inbox.unreadCount }}
        </span>
      </button>
      <YUserMenu
        class="header__profile"
        data-testid="Header-UserMenu-Block"
        v-bind="context"
        @click="(val: any) => transitions(val)"
        @language-switch="languageSwitch"
        @unmount-qr-auth="unmountQrAuth"
      />
    </div>
    <DesktopWindowControls v-if="desktop" />
  </header>
  <Teleport v-if="!windowOnly" to="body">
    <NotificationModal
      :open="state.notificationModalOpen"
      @close="state.notificationModalOpen = false"
    />
    <SupportChatModal
      v-if="state.supportOpened"
      :open="state.supportChatOpen"
      @close="state.supportChatOpen = false"
    />
    <QrAuth v-if="state.authQrModalOpen"
      data-testid="Header-QrAuth"
      :open="state.authQrModalOpen"
      :value="state.chatUrl"
      @unmount-close="() => (state.authQrModalOpen = false)"
    />
  </Teleport>
</template>
<script setup lang="ts">
import { computed, defineAsyncComponent, reactive, watch } from 'vue';
import HeaderResources from './HeaderResources.vue';
import appIcon from '../../src-tauri/icons/64x64.png';
import DesktopWindowControls from './DesktopWindowControls.vue';
import HeaderFullscreen from './HeaderFullscreen.vue';
import HeaderQuickAccess from './HeaderQuickAccess.vue';
import { useDesktopUpdateStore } from '@/stores/desktop-update';
import { isDesktopApp, isLocalDesktopApp } from '@/utils/desktop';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import i18n from '@/langs/config';
import { $tt } from '@/utils/translate';
import useFile from '@/extensions/file/use-file';
import NotificationModal from '@/components/Notification/NotificationModal.vue';
import { useSystemMessageInbox } from '@/stores/system-message-inbox';
import { MenuTypeEnum } from '@pksep/yui';
import { DEFAULT_AVATAR } from '@/utils/path';
import {
  getUserRoleLabel,
  isAdminRole
} from '@/components/Users/constants/roles';

defineProps<{ windowOnly?: boolean }>();

const QrAuth = defineAsyncComponent(() => import('./QrAuth/QrAuth.vue'));
const SupportChatModal = defineAsyncComponent(() => import('@/components/SupportChat/SupportChatModal.vue'));

const desktop = isDesktopApp();
const localDesktop = isLocalDesktopApp();
const router = useRouter();
const authStore = useAuthStore();
const inbox = useSystemMessageInbox();
const updates = useDesktopUpdateStore();
const updateLabel = computed(() =>
  updates.phase === 'installed' ? 'Перезапустить' : 'Обновить'
);
const { getLoadFile } = useFile();

const state = reactive({
  notificationModalOpen: false,
  supportOpened: false,
  supportChatOpen: false,
  authQrModalOpen: false,
  getAuth: computed(() => authStore.getAuth),
  chatUrl: computed(
    () => import.meta.env.VITE_CHAT_URL + '?token=' + state.getAuth.token
  ),
  avatarUrl: DEFAULT_AVATAR
});

const openSupport = (): void => {
  state.supportOpened = true;
  state.supportChatOpen = true;
};

watch(
  () => authStore.getAuth?.id,
  (): void => {
    state.notificationModalOpen = false;
    state.supportChatOpen = false;
    state.supportOpened = false;
  }
);

const context = computed(() => ({
  user: {
    name: authStore.getAuth.login,
    role: getUserRoleLabel(authStore.getAuth.role),
    avatar: state.avatarUrl
  },
  categories: [
    MenuTypeEnum.profile,
    // MenuTypeEnum.qrAuth,
    // MenuTypeEnum.theme,
    ...(isAdminRole(authStore.getAuth?.role) ? [MenuTypeEnum.options] : []),
    MenuTypeEnum.exit
  ],
  texts: {
    [MenuTypeEnum.profile]: $tt('userMenu.profile'),
    [MenuTypeEnum.options]: $tt('userMenu.options'),
    [MenuTypeEnum.exit]: $tt('userMenu.exit')
    // [MenuTypeEnum.qrAuth]: $tt('userMenu.qrAuth'),
    // [MenuTypeEnum.theme]: $tt('userMenu.theme')
  },
  // languages: {
  //   items: [
  //     { label: 'En', value: 'en' },
  //     { label: 'Ru', value: 'ru' }
  //   ],
  //   defaultValue: i18n.global.locale.value
  // },
  closeAfterClick: true
}));

const emits = defineEmits(['exit']);
const transitions = (options: string): void => {
  switch (options) {
    case 'profile':
      router.push({ name: 'profile', params: { id: state.getAuth.id } });
      break;
    case 'options':
      if (!isAdminRole(state.getAuth?.role)) return;
      router.push({ name: 'settings' });
      break;
    case 'exit':
      emits('exit');
      break;
  }
};

const languageSwitch = (lang: typeof i18n.global.locale): void => {
  i18n.global.locale.value = lang.value;
  document.documentElement.lang = i18n.global.locale.value;
};

const unmountQrAuth = (): void => {
  state.authQrModalOpen = true;
};

watch(
  () => authStore.getAuth?.image,
  async newImage => {
    state.avatarUrl = DEFAULT_AVATAR;

    if (!newImage) return;

    try {
      const fileUrl = await getLoadFile(newImage);
      if (!fileUrl) return;

      const response = await fetch(fileUrl);
      if (!response.ok) return;

      state.avatarUrl = fileUrl;
    } catch (err) {
      console.error('Error loading avatar:', err);
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.header {
  inset-inline: 0;
  box-sizing: border-box;
  height: var(--desktop-header-height, 40px);
  padding-inline-start: 10px;
  display: flex;
  align-items: center;
  position: fixed;
  top: 0;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
  z-index: 5;
  background-color: var(--white);
}

.header__space {
  flex: 1 1 20px;
  align-self: stretch;
  min-width: 0;
  display: grid;
  align-items: center;
  justify-items: center;
}

.logo__text {
  margin-top: 13px;
}

.logo__title {
  font-family: 'Rubic Mono One', serif;
  font-weight: 400;
  font-size: 8.6px;
  line-height: 11px;
  text-transform: uppercase;
  color: #9cbeff;
  display: block;
}

.header__app-icon {
  flex: none;
  margin-inline-end: 8px;
}

.header__beta {
  display: inline-flex;
  flex: none;
  align-items: center;
  box-sizing: border-box;
  padding: 0 6px;
  height: 18px;
  border-radius: 5px;
  background: #ffce59;
  color: #492900;
  font: 700 11px/1 system-ui, sans-serif;
  letter-spacing: 0.04em;
  user-select: none;
  margin-inline-end: 8px;
}

.header__user-menu {
  display: flex;
  justify-self: end;
  align-items: center;
  padding-right: 10px;
  gap: 8px;
}

.header__icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  color: var(--text-light-color);
  &.notification {
    position: relative;
    color: var(--text-disabled);
  }
  &.notification:hover,
  &.notification:focus-visible {
    color: var(--text-brand);
  }
}

.notification__badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background-color: var(--text-link);
  color: white;
  font-size: 10px;
  font-weight: bold;
  min-width: 14px;
  height: 14px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  border: 1.5px solid var(--surface-overlay);
}

.header__icon:hover,
.header__icon--active {
  color: var(--primary-color);
}

.chat-button__container {
  --size-right-menu: 404px;
  --size-left-menu: 345px;
  --default-width: 90dvw;
  --default-height: 90dvh;
}

.header__chat-modal > :deep(.modal-yui-kit__modal-content) {
  width: 90vw;
  height: 90vh;
  overflow: hidden;
}

button {
  all: unset;
  cursor: pointer;
  z-index: 4;
}

.header__update {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 24px;
  margin-inline: 4px 8px;
  padding-inline: 10px;
  border-radius: 5px;
  background: var(--action-primary-bg);
  color: var(--text-on-brand);
  font-size: 12px;
  font-weight: 600;
}
.header__update:is(:hover, :active) {
  background: var(--action-primary-active-bg);
}
.header button:focus-visible {
  outline: 2px solid var(--text-link, #407bff);
  outline-offset: 1px;
}

.header__user-menu :deep(.menu-yui-kit .menu-yui-kit__heading) {
  width: 154px;
  height: 32px;
  gap: 6px;
  padding: 2px 4px;
}
.header__user-menu :deep(.menu-yui-kit__avatar) {
  --size-avatar: 13px;
}
.header__update-icon {
  display: none;
}

.header__profile :deep(.menu-yui-kit__name) {
  font-size: 12px;
}
.header__profile :deep(.menu-yui-kit__role) {
  font-size: 10px;
}

@media (max-width: 1080px) {
  .header__user-menu :deep(.menu-yui-kit .menu-yui-kit__heading) {
    width: auto;
  }
  .header__profile :deep(.menu-yui-kit__names) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}
@media (max-width: 600px) {
  .header {
    padding-inline-start: 4px;
  }
  .header__user-menu {
    gap: 2px;
    padding-right: 3px;
  }
  .header__space {
    flex-basis: 0;
  }
  .header__update {
    margin-inline: 2px;
    padding-inline: 6px;
  }
}
@media (max-width: 360px) {
  .header__update {
    width: 26px;
    justify-content: center;
    padding: 0;
  }
  .header__update-label {
    display: none;
  }
  .header__update-icon {
    display: block;
    width: 16px;
    height: 16px;
  }
}

@media (max-width: 900px) {
  :global(:root:has(.header--desktop)) {
    --desktop-header-height: 58px;
  }

  .header--desktop {
    padding-block-end: 18px;
  }

  .header__resources {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 2px;
  }
}
</style>
