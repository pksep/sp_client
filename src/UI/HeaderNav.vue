<template>
  <header
    class="header"
    data-testid="Header"
    :class="{ 'header--desktop': desktop }"
  >
    <div
      class="header__space"
      :data-tauri-drag-region="desktop ? '' : undefined"
    ></div>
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
        class="header__icon notification"
        data-testid="Header-UserMenu-Notification"
        aria-label="Системные сообщения"
        title="Системные сообщения"
        aria-haspopup="dialog"
        :aria-expanded="state.notificationModalOpen"
        type="button"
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
    <QrAuth
      data-testid="Header-QrAuth"
      :open="state.authQrModalOpen"
      :value="state.chatUrl"
      @unmount-close="() => (state.authQrModalOpen = false)"
    />
  </Teleport>
</template>
<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import DesktopWindowControls from './DesktopWindowControls.vue';
import { isDesktopApp } from '@/utils/desktop';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import i18n from '@/langs/config';
import { $tt } from '@/utils/translate';
import useFile from '@/extensions/file/use-file';
import QrAuth from './QrAuth/QrAuth.vue';
import SupportChatModal from '@/components/SupportChat/SupportChatModal.vue';
import NotificationModal from '@/components/Notification/NotificationModal.vue';
import { useSystemMessageInbox } from '@/stores/system-message-inbox';
import { MenuTypeEnum } from '@pksep/yui';
import { DEFAULT_AVATAR } from '@/utils/path';
import {
  getUserRoleLabel,
  isAdminRole
} from '@/components/Users/constants/roles';

defineProps<{ windowOnly?: boolean }>();

const desktop = isDesktopApp();
const router = useRouter();
const authStore = useAuthStore();
const inbox = useSystemMessageInbox();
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
  height: 60px;
  padding-block: 10px;
  display: grid;
  gap: 20px;
  grid-template-columns: 1fr repeat(2, 1.3fr);
  align-items: center;
  align-content: center;
  position: fixed;
  top: 0;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
  z-index: 5;
  background-color: var(--white);
  display: flex;
  justify-content: space-between;
}

.header--desktop {
  box-sizing: border-box;
  height: var(--desktop-header-height);
  gap: 0;
  padding-block: 0;
}

.header__space {
  flex: 1;
  align-self: stretch;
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

.header__user-menu {
  display: flex;
  justify-self: end;
  align-items: center;
  padding-right: 10px;
  gap: 15px;
  & :deep(.menu-yui-kit__avatar) {
    --size-avatar: 20px;
  }
}

.header__icon {
  color: var(--text-light-color);
  &.notification {
    margin-right: 5px;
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

@media screen and (width < 768px) {
  .header {
    grid-template-columns: 1fr 1.3fr;
  }
}

:deep(.header__profile .menu-yui-kit__avatar) {
  --size-avatar: calc(20px);
}
</style>
