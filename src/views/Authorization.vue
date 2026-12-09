<template>
  <main class="authorization" data-testid="Authorization">
    <AuthorizationFigure
      class="authorization-logo__mobile"
      data-testid="Authorization-Figure"
      variant="login"
    />
    <section
      class="authorization__block authorization__block--relative"
      data-testid="Authorization-Section"
    >
      <NewYearLights />
      <article
        v-if="state.sessions?.length && state.isNotLogin"
        class="authorization__block-sessions"
        data-testid="Authorization-Section-Sessions"
      >
        <AuthorizationFigure
          class="authorization-logo__session-figure"
          data-testid="Authorization-Figure"
          variant="session"
        />
        <h1
          class="authorization__sessions-heading"
          data-testid="Authorization-Sessions-Title"
        >
          Вход в ERP-систему
        </h1>
        <h2
          class="authorization__sessions-subheading"
          data-testid="Authorization-Sessions-Subtitle"
        >
          C возвращением!
          <YIcon height="40" name="hand-sign-emoji" width="40" />
        </h2>
        <div
          class="authorization__account authorization__account--create"
          data-testid="Authorization-Sessions-AccountCreate"
          tabindex="0"
          @click="addAccount"
          @keyup.enter="addAccount"
        >
          <div
            class="authorization__account-create-icon"
            data-testid="Authorization-Sessions-CreateIcon"
          >
            <YIcon
              data-testid="Authorization-Sessions-CreateIconSvg"
              height="32"
              name="plus"
              width="32"
            />
          </div>
          <h3
            class="authorization__account-title"
            data-testid="Authorization-SessionsAccount-Title"
          >
            Добавить аккаунт
          </h3>
        </div>
        <div
          class="authorization__account-scroll"
          data-testid="Authorization-SessionsAccount-TitleScroll"
        >
          <template v-for="session of state.sessions" :key="session.id">
            <YSelectList
              class="authorization__account-section"
              data-testid="Authorization-SessionsAccount-SelectList"
              header-classes="authorization__account-header"
              options-classes="authorization__account-login"
            >
              <template #header>
                <Avatar
                  class="authorization__account-picture"
                  data-testid="sessions__account__picture__image"
                  :src="session.image"
                />
                <h3
                  class="authorization__account-title"
                  data-testid="Authorization-SelectList-Title"
                >
                  {{ session.login }}
                </h3>
                <p
                  class="authorization__block-sessions__account__description"
                  data-testid="Authorization-SelectList-Description"
                >
                  {{ session.serviceNumber }}
                </p>
              </template>
              <template #options>
                <span
                  class="authorization__account-overline"
                  data-testid="Authorization-SelectList-Overline"
                />
                <Password
                  v-model="state.loginData.password"
                  data-testid="Authorization-SelectList-Password"
                  @keyup.enter="
                    login({
                      serviceNumber: session.serviceNumber,
                      password: state.loginData.password,
                      saveSession: true
                    })
                  "
                />
                <YButton
                  class="authorization__login-button"
                  data-testid="Authorization-SelectList-Login"
                  size="small"
                  type="submit"
                  :disabled="state.isDisabledLogin"
                  @click="
                    login({
                      serviceNumber: session.serviceNumber,
                      password: state.loginData.password,
                      saveSession: true
                    })
                  "
                  >Войти</YButton
                >
              </template>
            </YSelectList>
          </template>
        </div>
      </article>
      <template v-else>
        <LoginForm
          v-model="state.loginData"
          data-testid="Authorization-LoginForm"
          :class="[
            'authorization__block-sessions-login',
            { 'authorization__block-sessions-login--page': !state.isNotLogin }
          ]"
          @unmount="login"
        >
          <template #header>
            <YButton
              v-if="!state.isNotLogin"
              class="authorization__nav-button authorization__nav-button--back"
              data-testid="Authorization-Login-ButtonExit"
              size="large"
              tabindex="0"
              type="ghost"
              @click="state.isNotLogin = true"
            >
              <template #left-icon>
                <YIcon
                  data-testid="Authorization-ButtonExit-Icon"
                  name="chevron-left"
                />
              </template>
              <span
                class="authorization__nav-button-text"
                data-testid="Authorization-ButtonExit-IconText"
              >
                Назад
              </span>
            </YButton>
          </template>
        </LoginForm>
      </template>
      <div
        v-if="state.sessions?.length"
        class="authorization__toolbar"
        data-testid="Authorization-ToolbarActive"
      >
        <span
          data-testid="Authorization-ToolbarActive-CircleLeft"
          :class="[
            `authorization__toolbar-circle`,
            { 'authorization__toolbar-circle--active': state.isNotLogin }
          ]"
        ></span>
        <span
          data-testid="Authorization-ToolbarActive-CircleRight"
          :class="[
            `authorization__toolbar-circle`,
            { 'authorization__toolbar-circle--active': !state.isNotLogin }
          ]"
        ></span>
      </div>
      <footer v-if="shutdownAvailable" class="authorization__power">
        <ShutdownButton :pending="shutdownPending" @confirm="shutdownComputer" />
      </footer>
    </section>
  </main>
</template>
<script setup lang="ts">
import { computed, onMounted, onBeforeMount, reactive, ref } from 'vue';
import { showMessage } from '@/utils';
import { type NavigationFailure, useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';

import AuthorizationFigure from '@/components/Authorization/AuthorizationFigure.vue';
import LoginForm from '@/components/Authorization/LoginForm.vue';
import Password from '@/components/Authorization/Password.vue';
import ShutdownButton from '@/components/Authorization/ShutdownButton.vue';
import { canShutdownComputer, requestComputerShutdown } from '@/utils/desktop';
import Avatar from '@/UI/Avatar/Avatar.vue';
import NewYearLights from '@/UI/Holidays/NewYearLights.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const router = useRouter();

const shutdownPending = ref(false);
const shutdownAvailable = ref(false);

onMounted(async (): Promise<void> => {
  shutdownAvailable.value = await canShutdownComputer();
});

const shutdownComputer = async (): Promise<void> => {
  if (shutdownPending.value) return;
  shutdownPending.value = true;

  try {
    await requestComputerShutdown();
    showMessage('', 'Команда выключения принята', 's');
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Не удалось выключить ПК';
    showMessage('', message, 'e');
  } finally {
    shutdownPending.value = false;
  }
};

const emits = defineEmits(['exit']);

const state = reactive({
  loginData: {
    serviceNumbers: [],
    logins: [],
    profiles: [],
    password: ''
  },
  loading: false,
  image: [],
  isNotLogin: true,
  isDisabledLogin: false,
  getUsers: computed(() => usersStore.getUsers),
  getAuth: computed(() => authStore.getAuth),
  sessions: null
});

const unAuth = (): void => authStore.unAuth();

const login = async (data: {
  serviceNumber: string;
  password: string;
  saveSession: boolean;
}): Promise<void | NavigationFailure> => {
  const res = await authStore.loginAuth(data);
  showMessage('', res.message, res.status !== 201 ? 'e' : 's');

  if (res.status !== 201) return;

  const token = authStore.getAuth?.token;
  const params = new URLSearchParams(window.location.search);
  const redirect = params.get('redirect');

  if (redirect && token) {
    try {
      const url = new URL(redirect, window.location.origin);
      url.searchParams.set('token', token);
      window.location.href = url.toString(); // редирект на redirect с токеном
      return;
    } catch (e) {
      console.error('Invalid redirect URL', redirect);
    }
  }

  const redirectUrl = sessionStorage.getItem('redirectUrl');

  if (redirectUrl) {
    sessionStorage.removeItem('redirectUrl');
    await router.replace(redirectUrl);
    return;
  } else {
    router.replace('/');
  }

  if (!state.getAuth?.id) {
    unAuth();
    emits('exit');
    return window.location.reload();
  }

  setTimeout(() => {
    router.push('/');
  }, 1000);
};

onBeforeMount(async () => {
  state.sessions = authStore.getSessions();
});

const addAccount = (): void => {
  state.isNotLogin = false;
};

onMounted(async () => {
  state.loading = true;
  try {
    const userList = await usersStore.getAllUsersList();

    state.loginData = {
      serviceNumbers: userList
        .map(item => item.serviceNumber)
        .sort((a, b) => Number(a) - Number(b))
        .map(String),
      logins: userList.map(item => item.login),
      profiles: userList,
      password: ''
    };

    const sessionForRemove = state.sessions.filter(
      session => !state.loginData.profiles.some(item => item.id === session.id)
    );
    if (sessionForRemove[0]?.id) {
      authStore.removeSession(sessionForRemove[0].id);
    }
  } catch (err) {
    if (state.sessions?.length) {
      state.loginData.profiles = state.sessions;
    }
    console.error(err);
  }
  state.loading = false;
});
</script>

<style scoped>
main.authorization {
  --max-padding: 55px;
  --toolbar-height: 36px;
  padding: var(--max-padding);
  display: grid;
  height: 100vh;
  grid-template-rows: 1fr;
  background-color: #d8e7fd;
  transition:
    padding 0.3s ease-in,
    transform 0.3s ease-in;
}

main.authorization.desktop-login {
  --login-header-height: var(--desktop-header-height);
  margin-top: var(--login-header-height);
  height: calc(100dvh - var(--login-header-height));
}

main.authorization:has(.authorization__toolbar) {
  padding-bottom: calc(var(--max-padding) + var(--toolbar-height));
}

section.authorization__block {
  border-radius: 25px;
  padding: 45px 10px;
  padding-block: 44px;
  min-height: calc(
    100dvh - var(--login-header-height, 0px) - 2 * var(--max-padding)
  );
  background: var(--white);
  overflow: hidden;
}

.authorization__block--relative {
  position: relative;
}

.authorization__power {
  display: flex;
  justify-content: flex-end;
  position: absolute;
  right: 16px;
  bottom: 12px;
}

@media (max-width: 640px), (max-height: 640px) {
  section.authorization__block > .authorization__power {
    position: static;
    margin: 12px 6px 0;
  }
}

@media (max-height: 640px) and (min-width: 481px) {
  main.authorization {
    --max-padding: 12px;
  }

  section.authorization__block {
    display: flex;
    flex-direction: column;
    padding: 12px;
  }

  section.authorization__block > :is(.login-form, .authorization__block-sessions) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }

  section.authorization__block :deep(.authorization__block--login) {
    margin-block: 8px;
    gap: 12px;
  }
}

.authorization__block:has(.authorization__toolbar) {
  &:deep(.authorization__block__login) {
    margin-bottom: 70px;
  }
}

article.authorization__block-sessions {
  --radius: 20px;
  --background: rgba(255, 255, 255, 0.5);
  max-width: 725px;
  height: calc(100% - 25px);
  display: grid;
  margin: 25px auto 0;
  justify-content: center;
  justify-items: center;
  align-content: start;
  gap: 25px;
  padding: 40px;
  background: var(--gradient4);
  border-radius: 25px;
}

.authorization__account-scroll {
  display: grid;
  overflow-y: auto;
  gap: 15px;
  scrollbar-width: none;
}

.authorization__sessions-heading {
  margin: 0;
  font-size: 24px;
  margin-top: -6px;
  text-align: center;
  color: var(--white);
}

.authorization__account,
:deep(.select-list-yui-kit__current.authorization__account-header) {
  --width: var(--selection-width, 461px);
  cursor: pointer;
  padding: 16.5px 15px;
  border: 0;
  background-color: var(--background);
  border-radius: var(--radius, 20px);
  display: grid;
  backdrop-filter: blur(30px);
  row-gap: 10px;
  column-gap: 15px;
  width: var(--width);
}

:deep(
    .authorization__account-section:has(
        ul.select-list-yui-kit__list[open='true']
      )
  ) {
  &:deep(.select-list-yui-kit__current.active-yui-kit) {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    border: 0;
  }
}

:deep(.authorization__account-header),
.authorization__account:not(.authorization__account--create) {
  justify-content: start !important;
  grid-template-areas:
    'a b'
    'a c';
}

:deep(.authorization__account-header) :deep(.authorization__account-title),
.authorization__account:not(.authorization__account--create)
  :deep(.authorization__account-title) {
  grid-area: b;
  align-self: end;
}

.authorization__account--create {
  align-items: center;
  grid-template-columns: 0.1fr 0.9fr;
  margin-bottom: -5px;
  padding: 15px;
}

.authorization__account--create :deep(.authorization__account-title) {
  color: var(--grey5);
  font-size: 16px;
}

.authorization__sessions-subheading {
  color: var(--white);
  font-size: 40px;
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0;
  margin-bottom: 15px;
}

.authorization__account-title {
  margin: 0;
  font-size: 18px;
}

.authorization__block-sessions__account__description {
  color: var(--text-neutral-color);
  margin: 0;
  grid-area: c;
  align-self: start;
}

figure.authorization__logo-figure {
  margin: 0;
}

.authorization__logo-figure--relative {
  position: relative;
}

.authorization__account-create-icon {
  display: grid;
  place-items: center;
  background-color: var(--white);
  height: 60px;
  width: 60px;
  color: var(--text-neutral-color);
  border-radius: 50%;
}

.authorization__account-picture {
  --size-avatar: 30px;
  grid-area: a;
  margin-bottom: -3px;
}

.authorization__account-section {
  --width: var(--selection-width, 461px);
  user-select: none;
}

:deep(.select-list-yui-kit__list.authorization__account-login) {
  display: grid;
  gap: 15px;
  background-color: var(--background);
  position: static;
  margin-top: 0;
  padding: 25px;
  padding-top: 0px;
  border-radius: 0 0 var(--radius) var(--radius);
  border: 0;
}

.authorization__account-login .authorization__account-overline {
  border: 1px solid var(--blue1);
  border-radius: 68px;
}

:deep(.select-list-yui-kit__list.authorization__account-login)
  fieldset.input-yui-kit {
  margin: 0;
  border-radius: 12px;
}

:deep(.select-list-yui-kit__list.authorization__account-login)
  fieldset.input-yui-kit::before {
  border: 0;
}

:deep(.select-list-yui-kit__list.authorization__account-login)
  input.input-yui-kit__input {
  padding-top: 18.5px;
  padding-bottom: 18.5px;
}

:deep(.select-list-yui-kit__list.authorization__account-login)
  button.button-yui-kit.authorization__login-button {
  padding: 16px;
  background: var(--blue1);
  justify-content: center;
  font-size: 20px;
}

.authorization__toolbar {
  display: grid;
  grid-auto-flow: column;
  column-gap: 10px;
  place-items: center;
  place-content: center;
  margin-top: 25px;
}

.authorization__toolbar-circle {
  display: inline-block;
  border-radius: 50%;
  width: 11px;
  height: 11px;
  background: var(--grey1);
}

.authorization__toolbar-circle--active {
  background: var(--blue1);
}

.authorization__nav-button {
  display: inline-grid;
  justify-self: start;
  align-items: center;
}

.authorization__nav-button :deep(span:first-child) {
  margin-top: 2px;
}

.authorization__nav-button-text {
  font-size: 20px;
  color: var(--text-color);
}

.authorization__nav-button--back {
  color: var(--tooltip-background-color);
  padding: 11.5px 13px;
  gap: 10px;
}

.authorization-logo__mobile {
  display: none;
}

.authorization__block-sessions-login--page :deep(.authorization__block--login) {
  margin-top: 40px;
  margin-bottom: 70px;
}

@keyframes --remove-padding-zoom {
  from {
    scale: 0;
    padding: var(--max-padding);
  }
  to {
    scale: 1;
    padding: 0;
  }
}

@media screen and (width <= 480px) {
  main.authorization {
    --max-padding: 15px;
    --toolbar-height: 6px;
    padding: 0;
    padding-inline: 16px;
    grid-template-rows: auto;
    padding-block: var(--padding-block);
    overflow: hidden;
    height: 100dvh;
    transform: --remove-padding-zoom 0.4s ease-out forwards;
  }

  :deep(.authorization__block--login) {
    font-size: 16px;
  }

  article.authorization__block-sessions {
    min-height: calc(100vh - 2 * var(--max-padding) - 149px);
    height: auto;
  }

  main.authorization:has(.authorization__toolbar) {
    --padding-block: 0;
    padding-inline: 0;
    background-color: var(--white);
    .authorization-logo__session-figure {
      display: block;
    }
    .authorization-figure__logo--login {
      display: none;
    }
    & figure.authorization-logo__mobile {
      display: none;
    }
    & section.authorization__block:has(.authorization__block-sessions-login) {
      .new-year-lights {
        display: none;
      }
    }
  }
  .authorization__toolbar {
    margin-top: 20px;
  }
  main.authorization:not(:has(.authorization__toolbar)) {
    & :deep(.authorization-figure__logo--login) {
      display: none;
    }
  }
  :deep(.authorization__block__figure.authorization-logo__mobile) {
    display: block;
    justify-self: end;
    align-self: start;
    margin-top: 40px;
  }
  section.authorization__block {
    min-height: auto;
    position: initial;
    height: min-content;
    & h2.authorization__block-sessions__subheading {
      font-size: 30.4px;
    }
  }

  :deep(.select-list-yui-kit__list.authorization__account-login) {
    padding: 16px;
  }

  section.authorization__block:not(:has(.authorization__toolbar)) {
    padding: 0;
    margin-top: -120px;
    & :deep(.authorization__block__login) {
      margin-bottom: 15.2px;
    }
  }

  .authorization__block-sessions-login--page
    :deep(.authorization__block--login) {
    height: calc(100dvh - 268px);
    align-content: start;
  }

  .login-form.authorization__block-sessions-login
    :deep(
      header.login-form__header > figure.authorization-figure__logo--login
    ) {
    margin-right: 0px;
  }

  :deep(.authorization__nav-button--back) {
    margin-top: -24px;
  }
  .authorization__block-sessions
    > .authorization__block__figure--session.authorization-logo__session-figure {
    margin-top: 25px;
  }
  .authorization__block-sessions__account {
    --width: 332px;
  }
  .authorization__block-sessions__account-info__section {
    --width: 332px;
  }
  article.authorization__block-sessions {
    --selection-width: calc(100vh / 2 - 98px);
    padding: 15px;
  }
  .authorization__sessions-subheading {
    font-size: 30px;
  }
  section.authorization__block:has(.authorization__toolbar) {
    padding: 45px 10px;
    padding-top: 30px;
    &:deep(.authorization__block__login) {
      margin-top: 63px;
      margin-bottom: 93px;
    }
  }
}

@media (width <= 384px) {
  main.authorization {
    --max-padding: 0px;
  }
  article.authorization__block-sessions {
    --selection-width: calc(100vh / 2 - 42px);
  }
  main.authorization:has(.authorization__toolbar) {
    overflow: scroll;
    padding-bottom: 0;
  }
  .authorization__toolbar {
    margin-top: 15px;
  }
  h1.authorization__sessions-heading {
    font-size: 22px;
  }
  .authorization__sessions-subheading {
    font-size: 22px;
  }
  section.authorization__block:not(:has(.authorization__toolbar)) {
    margin-top: 0;
  }
}
</style>
