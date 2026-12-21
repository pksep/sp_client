<template>
  <slot v-if="grant" />
  <YModal
    v-else
    :open="true"
    position="center"
    width="min(390px, calc(100vw - 32px))"
    height="auto"
    data-testid="FactorySettings-Dialog"
    aria-labelledby="factory-settings-title"
    @close="cancel"
  >
    <div class="factory-password">
      <h3 id="factory-settings-title">Системный пароль</h3>
      <form @submit.prevent="unlock">
        <label>
          Заводской пароль
          <YInput
            v-model="password"
            class="minor"
            data-testid="FactorySettings-Password"
            :type="TextFieldEnum.password"
            autocomplete="off"
            input-message=""
            hide-clear-button
          />
        </label>
      </form>
      <div class="factory-password__buttons">
        <YButton
          data-testid="FactorySettings-Cancel"
          :type="ButtonTypeEnum.outline"
          @click="cancel"
        >
          Отмена
        </YButton>
        <YButton
          data-testid="FactorySettings-Unlock"
          :disabled="!password || pending"
          @click="unlock"
        >
          Открыть
        </YButton>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { onBeforeUnmount, provide, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  Button as YButton,
  ButtonTypeEnum,
  Input as YInput,
  Modal as YModal,
  TextFieldEnum
} from '@pksep/yui';
import { factoryGrantKey, unlockFactorySettings } from '@/api/factory-settings';
import { useAuthStore } from '@/stores/auth';
import {
  readFactoryGrant,
  rememberFactoryGrant
} from '@/utils/factory-session';
import { showMessage, showRequestError } from '@/utils';

const router = useRouter();
const auth = useAuthStore();
const sessionToken = auth.getAuth?.token;
const grant = ref(readFactoryGrant(sessionToken));
const password = ref('');
const pending = ref(false);
let active = true;

provide(factoryGrantKey, grant);

async function unlock(): Promise<void> {
  if (!active || !password.value || pending.value) return;

  pending.value = true;
  try {
    const result = await unlockFactorySettings(password.value);
    if (active && sessionToken && auth.getAuth?.token === sessionToken) {
      rememberFactoryGrant(sessionToken, result);
      password.value = '';
      grant.value = result;
    }
  } catch (cause) {
    if (!active) return;

    const status =
      cause && typeof cause === 'object' && 'status' in cause
        ? cause.status
        : undefined;
    if (status === 403) {
      showRequestError(cause, 'Доступ запрещён');
      password.value = '';
    } else if (status === 503) {
      showMessage('', 'Заводской пароль не настроен на сервере.', 'e');
    } else {
      showMessage('', 'Не удалось проверить пароль. Попробуйте ещё раз.', 'e');
    }
  } finally {
    pending.value = false;
  }
}

function cancel(): void {
  active = false;
  void router.replace({ name: 'settings' });
}

onBeforeUnmount((): void => {
  active = false;
  password.value = '';
});
</script>

<style scoped>
.factory-password {
  display: grid;
  gap: 20px;
  padding: 24px;
  background: var(--white, #fff);
  border-radius: 12px;
}
.factory-password h3 {
  margin: 0;
}
.factory-password label {
  display: grid;
  gap: 8px;
}
.factory-password__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
