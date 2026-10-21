<template>
  <section class="login-form" :data-testid="props.dataTestid">
    <header class="login-form__header" data-testid="LoginForm-Header">
      <slot name="header" />
      <AuthorizationFigure
        class="authorization-figure__logo--login authorization-figure__logo--desktop"
        data-testid="LoginForm-Figure"
        variant="login"
      />
    </header>
    <div class="authorization__block--login" data-testid="LoginForm-Block">
      <h1 class="authorization__title" data-testid="LoginForm-Block-Title">
        Вход в СЭП:УП
      </h1>
      <div
        class="authorization__inputs"
        data-testid="LoginForm-Inputs-TabelNumber"
      >
        <label
          class="authorization__label authorization__label--darken"
          data-testid="LoginForm-TabelNumber-Label"
          for="serviceNumber"
          >Табельный номер</label
        >
        <YCombobox
          id="tabel"
          class="authorization__combobox"
          data-testid="LoginForm-TabelNumber-Combobox"
          placeholder="Введите табельный номер"
          :default-option="loginState.data.serviceNumber"
          :disable-open="loginState.data.serviceNumbers?.length == 0"
          :options="loginState.data.serviceNumbers"
          @change="getTabel"
          @error="findData"
          @focusout-option="changeCombobox"
          @keyup.enter="login"
        />
      </div>
      <div
        v-if="showLoginField"
        class="authorization__inputs"
        data-testid="LoginForm-Inputs-Login"
      >
        <label
          class="authorization__label authorization__label--darken"
          data-testid="LoginForm-Login-Label"
          for="initial"
          >Логин</label
        >
        <YCombobox
          id="initial"
          class="authorization__combobox"
          data-testid="LoginForm-Login-Combobox"
          name="initial"
          placeholder="Введите логин"
          :default-option="loginState.data.login"
          :disable-open="loginState.data.logins?.length == 0"
          :options="loginState.data.logins"
          @change="getLogin"
          @error="findData"
          @focusout-option="changeCombobox"
          @keyup.enter="login"
        />
      </div>
      <Password
        v-model="loginState.data.password"
        data-testid="LoginForm-Password"
        @keyup.enter="login"
      />
      <div
        class="authorization__save-account"
        data-testid="LoginForm-SaveAccount"
      >
        <YCheckbox
          id="save"
          v-model="loginState.isSaveSession"
          class="authorization__save-account-checkbox"
          data-testid="LoginForm-SaveAccount-Checkbox"
          size="big"
        />
        <label
          class="authorization__label authorization__label--checkbox"
          data-testid="LoginForm-Checkbox-Label"
          for="save"
        >
          Запомнить аккаунт
        </label>
      </div>
      <YButton
        ref="buttonLoginRef"
        class="authorization__button--login"
        data-testid="LoginForm-Login-Button"
        size="small"
        type="submit"
        :aria-hidden="loginState.isDisabledLogin"
        :disabled="loginState.isDisabledLogin"
        @click="login"
        @keyup.enter="login"
        >Войти</YButton
      >
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted, ref } from 'vue';
import Password from '@/components/Authorization/Password';
import AuthorizationFigure from '@/components/Authorization/AuthorizationFigure.vue';
import type { IDataTestIdProp } from './interfaces/interfaces';
import { showMessage } from '@/utils/';
import { isAuthLoginFieldVisible } from '@/config/auth';

interface Profile {
  id?: number;
  login: string;
  serviceNumber: string;
}

interface LoginData extends Profile {
  password: string | null;
  logins: string[];
  profiles: Profile[];
  serviceNumbers: string[];
}

interface State {
  data: LoginData;
  isSaveSession: boolean;
  isDisabledLogin: boolean;
}

const props = withDefaults(defineProps<IDataTestIdProp>(), {
  dataTestid: 'LoginForm'
});

const emits = defineEmits<
  (
    e: 'unmount',
    payload: {
      id: number;
      serviceNumber: string;
      login: string;
      password: string;
      saveSession: boolean;
    }
  ) => true
>();

const loginState = reactive<State>({
  data: {
    login: null,
    password: null,
    serviceNumber: null,
    logins: [],
    profiles: [],
    serviceNumbers: []
  },
  isSaveSession: true,
  isDisabledLogin: true
});

const buttonLoginRef = ref(null);
const showLoginField = isAuthLoginFieldVisible();

const loginData = defineModel<LoginData | null>();

const findData = (): void => {
  const arrLogins = loginState.data.logins;
  const arrTabels = loginState.data.serviceNumbers;
  const arrLoginsFilter = loginState.data.login
    ? arrLogins.includes(loginState.data.login)
    : false;

  const arrTabelsFilter = loginState.data.serviceNumber
    ? arrTabels.includes(loginState.data.serviceNumber)
    : false;

  const profileFound = showLoginField
    ? arrLoginsFilter || arrTabelsFilter
    : arrTabelsFilter;

  if (!profileFound) {
    showMessage(
      '',
      'Пользователь не найден или данные введены неправильно',
      'e'
    );
  }
  return;
};

const getLogin = (login: string): void => {
  loginState.data.login = login;
  loginState.data.serviceNumber =
    loginState.data.profiles.find(profile => profile.login === login)
      ?.serviceNumber || '';
};

const getTabel = (serviceNumber: string): void => {
  loginState.data.serviceNumber = serviceNumber;
  loginState.data.login =
    loginState.data.profiles.find(
      profile => profile.serviceNumber === serviceNumber
    )?.login || '';
};

watch(
  () => loginState.data.serviceNumber,
  newValue => {
    if (newValue) {
      getTabel(newValue);
    }
  },
  { once: true }
);

watch(
  () => loginState.data.login,
  newValue => {
    if (newValue) {
      getLogin(newValue);
    }
  },
  { once: true }
);

const login = (): void => {
  const profile = loginState.data.profiles.find(
    item => item.serviceNumber === loginState.data?.serviceNumber
  );

  if (!profile?.id) {
    showMessage(
      '',
      'Пользователь не найден или данные введены неправильно',
      'e'
    );

    return;
  }

  emits('unmount', {
    id: profile.id,
    serviceNumber: loginState.data.serviceNumber ?? '',
    login: loginState.data.login ?? '',
    password: loginState.data.password ?? '',
    saveSession: loginState.isSaveSession
  });
};

watch(
  loginData,
  () => {
    if (loginData.value) {
      loginState.data = loginData.value;
    }
  },
  { deep: true }
);

watch(
  [
    () => loginState.data.login,
    () => loginState.data.serviceNumber,
    () => loginState.data.password
  ],
  () => {
    const hasServiceNumber = Boolean(loginState.data.serviceNumber);
    const hasLogin = Boolean(loginState.data.login);
    const hasPassword = (loginState.data.password?.length ?? 0) > 2;

    loginState.isDisabledLogin = !(
      hasServiceNumber &&
      hasPassword &&
      (!showLoginField || hasLogin)
    );
  }
);

const changeCombobox = (): void => {
  if (
    !loginState.isDisabledLogin &&
    document.activeElement.tagName !== 'INPUT'
  ) {
    buttonLoginRef.value?.$el?.focus();
  }
};

onMounted(async () => {
  if (loginData.value) {
    loginState.data = loginData.value;
  }
});
</script>

<style scoped>
.login-form {
  width: 100%;
}

.authorization__title {
  font-size: 30px;
  font-weight: normal;
  margin-bottom: 5px;
  margin-top: 12px;
}

.authorization__save-account {
  display: inline-grid;
  grid-template-columns: 9.4% 99.6%;
  justify-items: start;
  margin-top: 5px;
  margin-bottom: 5px;
  align-items: center;
}

button.button-yui-kit.authorization__button--login {
  background: var(--primary-color);
  font-size: 20px;
  padding: 16px 13px;
  justify-content: center;
  &:focus,
  &:focus-visible,
  &:hover {
    color: var(--white);
    background: #548cf6;
  }
  &.disabled-yui-kit {
    color: var(--text-neutral-color);
    background: var(--button-neutral-color);
  }
}

.authorization__label {
  color: var(--text-light-color);
}

.authorization__label.authorization__label--darken {
  color: #666666;
}

label.authorization__label.authorization__label--checkbox {
  font-size: 18px;
  user-select: none;
}

.authorization__block--login {
  display: grid;
  place-content: center;
  font-size: 14px;
  gap: 25px;
  margin-top: 44px;
  margin-bottom: 129px;
  width: fit-content;
  max-width: 100%;
  justify-self: center;
}

.authorization__inputs {
  display: grid;
  gap: 7px;
}

.authorization__save-account-checkbox:disabled {
  border-color: var(--text-light-color);
}

.authorization__combobox {
  --width: 460px;
  & :deep(input.combobox__input) {
    width: var(--width);
    appearance: none;
    font-size: 16px;
    padding: 17px 15px;
    border-radius: var(--radius);
  }
  & :deep(.filter__header) {
    --radius: 12px;
    width: var(--width);
    color: var(--text-light-color);
    padding: 0;
    border-color: #66666659;
    max-width: var(--width);
    & input.combobox__input::placeholder {
      color: var(--text-light-color);
    }
  }
  & :deep(.filter__options) {
    padding: 5px 10px;
    max-height: 185px;
    max-width: 100%;
  }
  & :deep(li.truncate-yui-kit) {
    width: initial;
    margin-top: 5px;
    &:last-child {
      margin-bottom: 5px;
    }
  }
}

header.authorization__header {
  display: grid;
  grid-auto-flow: column;
  align-items: center;
  padding: 0 40px;
  width: 100%;
}

header.login-form__header :deep(.authorization-figure__logo--login) {
  margin: 0;
  margin-right: 40px;
  justify-self: end;
}

@media (width <= 640px) {
  .authorization__block--login {
    align-self: center;
    margin-top: 15px;
    margin-bottom: 15px;
    padding-inline: 15px;
    grid-template-columns: max-content;
  }
  .authorization__title {
    margin-top: 0;
  }
  header.login-form__header {
    display: flex;
    justify-content: space-between;
    padding: 0;
  }

  .authorization__combobox {
    --width: 348px;
  }
  .authorization__combobox :deep(.filter__options) {
    max-height: 117px;
  }
  .authorization__combobox :deep(input.combobox__input) {
    padding-block: 18px;
  }
  :deep(fieldset.input-yui-kit.authorization__input)
    input.input-yui-kit__input {
    padding-block: 17.5px;
  }
}

@media (width <= 384px) {
  .authorization__combobox {
    --width: 332px;
  }
  .authorization__block-sessions-login {
    max-height: 573px;
  }
}
</style>
